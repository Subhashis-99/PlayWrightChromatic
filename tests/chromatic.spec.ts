import "@chromatic-com/playwright"; // patch Page at runtime
import { test } from "@playwright/test";

test("DEV – Header visual snapshot", async ({ browser }) => {
  const context = await browser.newContext({
    httpCredentials: { username: "webDest", password: "pgDjUXIdKUrxoeyh0bRT" },
  });

  const page = await context.newPage();

  await page.goto("https://centrum-en-gb.web-dest.eip.dev.haleon.com/", {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });

  const cookieBtn = page.getByRole("button", { name: /accept/i });
  if (await cookieBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    await cookieBtn.click();
  }

  const header = page.locator("header");
  await header.waitFor({ state: "visible", timeout: 60000 });

  // ✅ Cast to any to satisfy TypeScript
  await (page as any).chromaticSnapshot("DEV - Header");

  await context.close();
});
