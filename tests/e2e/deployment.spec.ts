import { expect, test } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:3108" });

test("första produktionsdeployen visar startsidan med stängd enkät och skyddad admin", async ({
  page,
  request,
}) => {
  await page.goto("/?source=qr");
  await expect(
    page.getByRole("heading", { name: "Vilken AI-typ är du?" }),
  ).toBeVisible();
  await expect(page.getByText("Enkäten är stängd för svar.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Starta testet" })).toHaveCount(
    0,
  );
  await page.getByRole("link", { name: "Läs hur vi hanterar svaren" }).click();
  await expect(
    page.getByRole("heading", { name: "Så hanterar vi svaren" }),
  ).toBeVisible();
  await expect(page.getByText("Enkäten är stängd för svar.")).toBeVisible();
  await page.goto("/survey?mode=kiosk");
  await expect(page).toHaveURL(
    "http://127.0.0.1:3108/?mode=kiosk&source=kiosk",
  );
  await expect(page.getByText("Enkäten är stängd för svar.")).toBeVisible();
  for (const path of ["/api/sessions", "/api/submissions"])
    expect((await request.post(path, { data: {} })).status()).toBe(503);
  for (const path of ["/api/admin/stats", "/api/admin/export"])
    expect((await request.get(path)).status()).toBe(403);
  expect((await request.get("/api/auth/signin")).status()).toBe(503);
});
