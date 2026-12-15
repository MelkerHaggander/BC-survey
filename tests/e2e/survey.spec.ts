import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { encode } from "next-auth/jwt";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
async function start(p: Page, query = "") {
  await p.goto("/" + query);
  await p.getByRole("button", { name: "Starta testet" }).click();
  await expect(p.locator("legend")).toContainText("Hur ofta");
}
async function choice(p: Page, label: string, next = true) {
  await p.getByLabel(label, { exact: true }).check();
  if (next)
    await p.getByRole("button", { name: "Fortsätt", exact: true }).click();
}
async function observer(p: Page) {
  await choice(p, "Aldrig");
  await choice(p, "Jag har inget behov");
  await choice(p, "Annat");
  await choice(p, "Ganska positivt");
  await choice(p, "Vet inte");
}
for (const width of [320, 390, 768, 1280])
  test("layout och start vid " + width + " px", async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await start(page);
    await expect(page.locator("legend")).toBeFocused();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("button", { name: "Fortsätt" }).click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText(
      "Välj",
    );
    await expect(page.locator("legend")).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await expect(page.getByRole("radio").first()).toBeChecked();
    if (width === 390)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
test("vuxen, offline, refresh, återförsök efter commit och delning", async ({
  page,
  context,
}) => {
  await start(page, "?source=qr");
  await choice(page, "Aldrig");
  await context.setOffline(true);
  await expect(
    page.getByText("Ingen anslutning", { exact: false }),
  ).toBeVisible();
  await choice(page, "Jag har inget behov");
  await context.setOffline(false);
  await page.reload();
  await choice(page, "Annat");
  await choice(page, "Ganska positivt");
  await choice(page, "Vet inte");
  await choice(page, "20–29 år", false);
  await page.getByRole("button", { name: "Utveckla mina svar" }).click();
  await page.locator("textarea").first().fill("Frivillig testkommentar");
  expect(
    await page.evaluate(() => JSON.stringify(sessionStorage)),
  ).not.toContain("Frivillig testkommentar");
  await page.route(
    "**/api/submissions",
    async (route) => {
      const res = await route.fetch();
      expect(res.ok()).toBe(true);
      await route.abort("failed");
    },
    { times: 1 },
  );
  await page.getByRole("button", { name: "Skicka in", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Vi kunde inte bekräfta",
  );
  await page.getByRole("button", { name: "Skicka in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "AI-observatören" }),
  ).toBeVisible();
  expect(await page.evaluate(() => Object.keys(sessionStorage))).toEqual([
    "bc.profile.v1",
  ]);
  await page.evaluate(() =>
    Object.defineProperty(navigator, "share", {
      value: (data: ShareData) => {
        document.body.dataset.shared = JSON.stringify(data);
        return Promise.resolve();
      },
    }),
  );
  await page.getByRole("button", { name: "Dela min profil" }).click();
  expect(
    JSON.parse((await page.locator("body").getAttribute("data-shared"))!),
  ).toEqual({
    text: "AI-observatören",
    url: "http://127.0.0.1:3107/?source=share",
  });
});
test("kiosk varning, förlängning och rensning", async ({ page }) => {
  await start(page, "?mode=kiosk&source=kiosk");
  await page.clock.install();
  await choice(page, "Aldrig");
  await page.clock.fastForward(106000);
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "inaktivitet",
  );
  await page.getByRole("button", { name: "Fortsätt svara" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  await page.clock.fastForward(121000);
  await expect(
    page.getByRole("button", { name: "Starta testet" }),
  ).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
});
for (const manual of [true, false])
  test(
    "kiosk nästa deltagare " + (manual ? "knapp" : "timeout"),
    async ({ page }) => {
      await start(page, "?mode=kiosk");
      await observer(page);
      await choice(page, "Under 16 år", false);
      await expect(
        page.getByRole("button", { name: "Utveckla mina svar" }),
      ).toHaveCount(0);
      await page.getByRole("button", { name: "Skicka in" }).click();
      await expect(
        page.getByRole("heading", { name: "AI-observatören" }),
      ).toBeVisible();
      if (manual) {
        await page.getByRole("button", { name: "Nästa deltagare" }).click();
      } else {
        await page.clock.install();
        await page.reload();
        await expect(
          page.getByRole("button", { name: "Nästa deltagare" }),
        ).toBeVisible();
        await page.clock.fastForward(31000);
      }
      await expect(
        page.getByRole("button", { name: "Starta testet" }),
      ).toBeVisible();
      await page.goto("/survey?mode=kiosk");
      await expect(
        page.getByRole("button", { name: "Starta testet" }),
      ).toBeVisible();
      expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
    },
  );
test("admin kräver session och kontrollerar tillåtet konto på varje route", async ({
  page,
  context,
}) => {
  for (const path of ["/api/admin/stats", "/api/admin/export"])
    expect((await page.request.get(path)).status()).toBe(403);
  const secret = parseEnv(readFileSync(".local/test.env", "utf8")).AUTH_SECRET;
  if (!secret) throw Error("Testmiljön saknar sessionsnyckel.");
  for (const id of ["102", "101"]) {
    const jwt = await encode({ secret, token: { githubId: id } });
    await context.addCookies([
      {
        name: "next-auth.session-token",
        value: jwt,
        url: "http://127.0.0.1:3107",
      },
    ]);
    await page.goto("/admin");
    if (id === "102") {
      await expect(page).toHaveURL(/signin/);
      expect((await page.request.get("/api/admin/export")).status()).toBe(403);
    } else {
      await expect(
        page.getByRole("heading", { name: "Insamling" }),
      ).toBeVisible();
      await page.getByLabel("Till", { exact: true }).fill("2000-01-01");
      await page.getByRole("button", { name: "Uppdatera" }).click();
      await expect(page.getByText("Inga svar ännu.")).toBeVisible();
      const link = await page
        .getByRole("link", { name: "Hämta CSV" })
        .getAttribute("href");
      const csv = await page.request.get(link!);
      expect(csv.ok()).toBe(true);
      expect((await csv.text()).trim().split("\n")).toHaveLength(1);
    }
  }
});
test("flerverktygsflöde, ändring bakåt och bevarade val", async ({ page }) => {
  await start(page);
  await choice(page, "Minst en gång i veckan, men inte varje dag");
  await page.getByLabel("Claude", { exact: true }).check();
  await page.getByLabel("Vet inte", { exact: true }).check();
  await expect(page.getByLabel("Claude", { exact: true })).not.toBeChecked();
  await page.getByLabel("ChatGPT", { exact: true }).check();
  await page.getByLabel("Annat AI-verktyg").check();
  await expect(page.getByText("Fråga 2 av 10")).toBeVisible();
  await page.getByRole("button", { name: "Fortsätt" }).click();
  await choice(page, "Arbete");
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Fortsätt" }).click();
  await choice(page, "Vet inte");
  await choice(page, "2–3 gånger");
  await choice(page, "Ofta");
  await page.getByRole("button", { name: "Tillbaka" }).click();
  await expect(page.getByLabel("Ofta", { exact: true })).toBeChecked();
  await page.getByRole("button", { name: "Fortsätt" }).click();
  await choice(page, "Ganska positivt");
  await choice(page, "Ganska användbar");
  await choice(page, "Vill inte svara", false);
  await page.getByRole("button", { name: "Skicka in" }).click();
  await expect(page.getByRole("heading", { name: "AI-mixaren" })).toBeVisible();
});
test("avbruten start kan återförsökas och avslut bekräftas", async ({
  page,
}) => {
  await page.goto("/");
  await page.route("**/api/sessions", (r) => r.abort(), { times: 1 });
  await page.getByRole("button", { name: "Starta testet" }).click();
  await expect(
    page.getByText("Kontrollera anslutningen", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Starta testet" }).click();
  await expect(page.locator("legend")).toBeVisible();
  await page.getByRole("button", { name: "Avsluta", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Avsluta och radera" }).click();
  await expect(
    page.getByRole("button", { name: "Starta testet" }),
  ).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
});
test("kiosk skyddar pågående inskickning och webbläsarhistorik", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/privacy");
  await start(page, "?mode=kiosk");
  await observer(page);
  await choice(page, "16–17 år", false);
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/submissions", async (route) => {
    const response = await route.fetch();
    await held;
    await route.fulfill({ response });
  });
  // Deadline is near even though the submission button has just been pressed.
  await page.evaluate(() => {
    document.addEventListener(
      "submit",
      () => {
        const key = "bc.survey.v1";
        const d = JSON.parse(sessionStorage.getItem(key)!);
        d.touched = Date.now() - 119900;
        sessionStorage.setItem(key, JSON.stringify(d));
      },
      { once: true },
    );
  });
  await page.getByRole("button", { name: "Skicka in" }).click();
  await page.clock.fastForward(1100);
  await expect(page.getByRole("button", { name: "Skickar…" })).toBeDisabled();
  release();
  await expect(
    page.getByRole("heading", { name: "AI-observatören" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Nästa deltagare" }).click();
  await expect(
    page.getByRole("button", { name: "Starta testet" }),
  ).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/privacy/);
  await page.goForward();
  await expect(
    page.getByRole("button", { name: "Starta testet" }),
  ).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
});

test("den lokala loggan och den ljusa startsidan fungerar i mobil och desktop", async ({
  page,
}) => {
  await page.goto("/");
  const logo = page
    .getByRole("banner")
    .getByRole("img", { name: "Boring Context" });
  await expect(logo).toBeVisible();
  expect(
    await logo.evaluate(async (element: HTMLImageElement) => {
      await element.decode();
      return (
        new URL(element.currentSrc).origin === location.origin &&
        element.naturalWidth > 0
      );
    }),
  ).toBe(true);
  for (const width of [320, 390, 768, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).colorScheme,
      ),
    ).toBe("light");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(
      page.getByRole("button", { name: "Starta testet" }),
    ).toBeVisible();
  }
  await page.getByRole("link", { name: "Läs hur vi hanterar svaren" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(logo).toBeVisible();
});
