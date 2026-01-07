import { test, expect } from "@chromatic-com/playwright";
import type { Page } from "@playwright/test";

const AUTH = {
  username: "webDest",
  password: "pgDjUXIdKUrxoeyh0bRT",
};

const VIEWPORT = { width: 1280, height: 800 };

const ENVS = [
  {
    name: "DEV",
    url: "https://centrum-en-gb.web-dest.eip.dev.haleon.com/",
    selector: ".t-header-placeholder",
  },
  {
    name: "UAT",
    url: "https://centrum-en-gb.web-dest.eip.uat.haleon.com/",
    selector: ".t-header-container--sticky-placeholder",
  },
];

test.describe("Header Visual Regression (Chromatic)", () => {
  test.setTimeout(120000);

  for (const env of ENVS) {
    test(`${env.name} header`, async ({ page }) => {
      await page.context().setHTTPCredentials(AUTH);
      await page.setViewportSize(VIEWPORT);

      await page.goto(env.url, { waitUntil: "domcontentloaded" });

      await acceptCookiesIfPresent(page);
      await lockHeaderCSS(page);

      const header = page.locator(env.selector);
      await expect(header).toBeVisible();

      // ✅ DO NOTHING ELSE
      // Chromatic snapshots automatically here
    });
  }
});

async function acceptCookiesIfPresent(page: Page) {
  const cookieBtn = page.getByRole("button", { name: "Accept All Cookies" });
  if (await cookieBtn.isVisible({ timeout: 5000 })) {
    await cookieBtn.click();
  }
}

async function lockHeaderCSS(page: Page) {
  await page.addStyleTag({
    content: `
      header,
      .t-header-placeholder,
      .t-header-container--sticky-placeholder {
        height: 273px !important;
        min-height: 273px !important;
        max-height: 273px !important;
        width: 1280px !important;
        margin: 0 auto !important;
        padding: 0 !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
      }
    `,
  });
}
