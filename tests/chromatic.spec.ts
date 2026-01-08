// tests/dev-header-chromatic.spec.ts
import { test, expect } from "@playwright/test";
import "@chromatic-com/playwright"; // <-- important: this injects chromaticSnapshot

test("DEV header snapshot", async ({ browser }) => {
  const context = await browser.newContext({
    httpCredentials: { username: "webDest", password: "pgDjUXIdKUrxoeyh0bRT" },
  });

  const page = await context.newPage();
  await page.goto("https://centrum-en-gb.web-dest.eip.dev.haleon.com/", {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });

  const header = page.locator("header");
  await expect(header).toBeVisible();

  // ✅ Take a Chromatic snapshot
  // Only works when running via `npx chromatic --playwright`
  await (page as any).chromaticSnapshot("DEV - Header");

  await context.close();
});
