import { test, expect } from "@chromatic-com/playwright";
import type { Page, Browser } from "playwright";
import fs from "fs";
import path from "path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

// Core configuration...
const AUTH = { username: "webDest", password: "pgDjUXIdKUrxoeyh0bRT" };
const VIEWPORT = { width: 1280, height: 800 };

// Environment-specific targets
const ENVS = {
  dev: {
    url: "https://centrum-en-gb.web-dest.eip.dev.haleon.com/",
    selector: ".t-header-placeholder",
    screenshot: "dev-header.png",
  },
  uat: {
    url: "https://centrum-en-gb.web-dest.eip.uat.haleon.com/",
    selector: ".t-header-container--sticky-placeholder",
    screenshot: "uat-header.png",
  },
};

// Pixel difference threshold for failing the test
const MAX_DIFF_PIXELS = 10;

test.describe("Header Visual Regression", () => {
  test.setTimeout(120000); // 2 minutes

  test("UAT header matches DEV baseline", async ({ browser }) => {
    // Capture DEV baseline
    await captureHeader(browser, ENVS.dev);

    // Capture UAT and compare with DEV
    await captureHeader(browser, ENVS.uat);
    const diffPixels = compareImages(
      ENVS.dev.screenshot,
      ENVS.uat.screenshot,
      "diff-header.png"
    );

    expect(
      diffPixels,
      `Header visual mismatch! See diff-header.png`
    ).toBeLessThanOrEqual(MAX_DIFF_PIXELS);
  });
});

/**
 * Capture a screenshot of the header
 */
async function captureHeader(
  browser: Browser,
  config: { url: string; selector: string; screenshot: string }
) {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    httpCredentials: AUTH,
  });

  const page: Page = await context.newPage();

  try {
    await page.goto(config.url, { waitUntil: "domcontentloaded" });

    // Click cookies if visible
    const cookieBtn = page.getByRole("button", { name: "Accept All Cookies" });
    if (await cookieBtn.isVisible({ timeout: 5000 })) {
      await cookieBtn.click();
    }

    // Lock header layout
    await lockHeaderCSS(page);

    const header = page.locator(config.selector);
    await expect(header).toBeVisible();

    // Capture screenshot manually
    const screenshotPath = path.join(process.cwd(), config.screenshot);
    await header.screenshot({ path: screenshotPath });
    console.log(`Saved screenshot: ${screenshotPath}`);
  } finally {
    await context.close();
  }
}

/**
 * Lock header CSS to prevent layout shifts
 */
async function lockHeaderCSS(page: Page) {
  await page.addStyleTag({
    content: `
      header,
      .t-header-placeholder,
      .t-header-container--sticky-placeholder,
      .box {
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

/**
 * Compare two screenshots and write a diff image
 */
function compareImages(
  img1Path: string,
  img2Path: string,
  diffPath: string
): number {
  const img1 = PNG.sync.read(fs.readFileSync(img1Path));
  const img2 = PNG.sync.read(fs.readFileSync(img2Path));
  const { width, height } = img1;
  const diff = new PNG({ width, height });

  const diffPixels = pixelmatch(
    img1.data,
    img2.data,
    diff.data,
    width,
    height,
    { threshold: 0.1 }
  );
  fs.writeFileSync(diffPath, PNG.sync.write(diff));

  console.log(`Diff pixels: ${diffPixels}, saved diff image: ${diffPath}`);
  return diffPixels;
}
