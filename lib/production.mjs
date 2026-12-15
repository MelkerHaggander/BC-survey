import { z } from "zod";
export function checkProduction() {
  if (process.env.VERCEL_ENV !== "production") return;
  const https = z.url({ protocol: /^https$/ });
  const schema = z.object({
    DATABASE_URL: z
      .string()
      .url()
      .refine((v) => {
        if (!URL.canParse(v)) return false;
        const u = new URL(v);
        return (
          ["postgres:", "postgresql:"].includes(u.protocol) &&
          ["verify-full", "require"].includes(u.searchParams.get("sslmode"))
        );
      }),
    AUTH_SECRET: z.string().min(32),
    AUTH_GITHUB_ID: z.string().min(1),
    AUTH_GITHUB_SECRET: z.string().min(1),
    ADMIN_GITHUB_IDS: z.string().regex(/^\d+(,\s*\d+)*$/),
    NEXTAUTH_URL: https,
    NEXT_PUBLIC_SITE_URL: https,
    NEXT_PUBLIC_PRODUCT_URL: https,
    PRIVACY_CONTROLLER: z.string().trim().min(2),
    PRIVACY_CONTACT: z.email(),
    PRIVACY_LEGAL_BASIS: z.string().trim().min(5),
    RETENTION_DAYS: z.coerce.number().int().positive().max(3650),
    LAUNCH_APPROVED: z.literal("yes"),
  });
  const parsed = schema.safeParse(process.env);
  if (!parsed.success)
    throw Error(
      "Produktionsspärr. Kontrollera " +
        parsed.error.issues.map((i) => i.path.join(".")).join(", "),
    );
  if (
    new URL(parsed.data.NEXTAUTH_URL).origin !==
    new URL(parsed.data.NEXT_PUBLIC_SITE_URL).origin
  )
    throw Error("Webbadresserna måste använda samma origin.");
}
