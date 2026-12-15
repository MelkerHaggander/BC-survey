import { it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
const approved = {
  VERCEL_ENV: "production",
  DATABASE_URL: "postgresql://test.invalid/survey?sslmode=verify-full",
  AUTH_SECRET: randomBytes(32).toString("hex"),
  AUTH_GITHUB_ID: "test",
  AUTH_GITHUB_SECRET: "test",
  ADMIN_GITHUB_IDS: "101, 202",
  NEXTAUTH_URL: "https://survey.example.org",
  NEXT_PUBLIC_SITE_URL: "https://survey.example.org",
  NEXT_PUBLIC_PRODUCT_URL: "https://example.org",
  PRIVACY_CONTROLLER: "Testorganisation",
  PRIVACY_CONTACT: "test@example.org",
  PRIVACY_LEGAL_BASIS: "Exempel för test",
  RETENTION_DAYS: "90",
  LAUNCH_APPROVED: "yes",
};
function guard(changes: Record<string, string>) {
  return spawnSync(process.execPath, ["scripts/check-production.mjs"], {
    env: { NODE_ENV: "production", ...approved, ...changes },
    encoding: "utf8",
  });
}
it("kräver dokumenterade produktionsinställningar", () => {
  expect(guard({}).status).toBe(0);
  for (const field of [
    "LAUNCH_APPROVED",
    "PRIVACY_CONTROLLER",
    "PRIVACY_CONTACT",
    "PRIVACY_LEGAL_BASIS",
    "DATABASE_URL",
    "ADMIN_GITHUB_IDS",
    "AUTH_SECRET",
  ]) {
    const result = guard({ [field]: "" });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(field);
    expect(result.stderr).not.toContain(approved.AUTH_SECRET);
  }
  expect(guard({ NEXTAUTH_URL: "https://other.example.org" }).status).toBe(1);
});
