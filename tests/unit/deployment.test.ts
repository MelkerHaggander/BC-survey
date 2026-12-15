import { it, expect, vi } from "vitest";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { adminConfigured, collectionStatus } from "../../lib/production.mjs";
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
function guard(settings: Record<string, string | undefined>) {
  return spawnSync(process.execPath, ["scripts/check-production.mjs"], {
    env: { NODE_ENV: "production", VERCEL_ENV: "production", ...settings },
    encoding: "utf8",
  });
}
it("bygger en stängd produktion även utan inställningar", () => {
  for (const settings of [{}, { LAUNCH_APPROVED: "no" }]) {
    const result = guard(settings);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("stängd insamling");
  }
});
it("kräver giltiga skarpa inställningar när insamlingen ska öppnas", () => {
  expect(guard(approved).status).toBe(0);
  expect(
    guard({ ...approved, NEXT_PUBLIC_PRODUCT_URL: undefined }).status,
  ).toBe(0);
  expect(guard({ ...approved, NEXT_PUBLIC_PRODUCT_URL: "" }).status).toBe(0);
  for (const field of [
    "PRIVACY_CONTROLLER",
    "PRIVACY_CONTACT",
    "PRIVACY_LEGAL_BASIS",
    "RETENTION_DAYS",
    "DATABASE_URL",
    "ADMIN_GITHUB_IDS",
    "AUTH_SECRET",
    "AUTH_GITHUB_ID",
    "AUTH_GITHUB_SECRET",
    "NEXTAUTH_URL",
    "NEXT_PUBLIC_SITE_URL",
  ]) {
    const result = guard({ ...approved, [field]: "" });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(field);
    expect(result.stderr).not.toContain(approved.AUTH_SECRET);
  }
  expect(
    guard({ ...approved, NEXTAUTH_URL: "https://other.example.org" }).status,
  ).toBe(1);
  expect(
    guard({ ...approved, NEXT_PUBLIC_PRODUCT_URL: "http://example.org" })
      .status,
  ).toBe(1);
});
it("behåller konfigurerad administration när insamlingen är stängd", () => {
  try {
    for (const [name, value] of Object.entries(approved))
      vi.stubEnv(name, value);
    vi.stubEnv("LAUNCH_APPROVED", "no");
    expect(collectionStatus().open).toBe(false);
    expect(adminConfigured()).toBe(true);
    vi.stubEnv("AUTH_SECRET", "test");
    expect(adminConfigured()).toBe(false);
  } finally {
    vi.unstubAllEnvs();
  }
});
