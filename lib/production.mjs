import { z } from "zod";

const https = z.url({ protocol: /^https$/ });
const adminSettings = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }).refine((value) => {
    const url = URL.parse(value);
    return (
      url &&
      ["verify-full", "require"].includes(url.searchParams.get("sslmode"))
    );
  }),
  AUTH_SECRET: z.string().min(32),
  AUTH_GITHUB_ID: z.string().trim().min(1),
  AUTH_GITHUB_SECRET: z.string().trim().min(1),
  ADMIN_GITHUB_IDS: z.string().regex(/^\d+(,\s*\d+)*$/),
  NEXTAUTH_URL: https,
  NEXT_PUBLIC_SITE_URL: https,
});
const collectionSettings = adminSettings.extend({
  NEXT_PUBLIC_PRODUCT_URL: https.or(z.literal("")).optional(),
  PRIVACY_CONTROLLER: z.string().trim().min(2),
  PRIVACY_CONTACT: z.email(),
  PRIVACY_LEGAL_BASIS: z.string().trim().min(5),
  RETENTION_DAYS: z.coerce.number().int().positive().max(3650),
});

function invalidSettings(schema) {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success)
    return [
      ...new Set(parsed.error.issues.map((issue) => issue.path.join("."))),
    ];
  if (
    new URL(parsed.data.NEXTAUTH_URL).origin !==
    new URL(parsed.data.NEXT_PUBLIC_SITE_URL).origin
  )
    return ["NEXTAUTH_URL", "NEXT_PUBLIC_SITE_URL"];
  return [];
}

export function collectionStatus() {
  if (process.env.VERCEL_ENV !== "production")
    return { open: true, invalidSettings: [] };
  if (process.env.LAUNCH_APPROVED !== "yes")
    return { open: false, invalidSettings: [] };
  const invalid = invalidSettings(collectionSettings);
  return { open: invalid.length === 0, invalidSettings: invalid };
}

export function adminConfigured() {
  return (
    process.env.VERCEL_ENV !== "production" ||
    invalidSettings(adminSettings).length === 0
  );
}
