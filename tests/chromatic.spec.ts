import { test, expect } from "@chromatic-com/playwright";

test("Simple Chromatic test with UI change", async ({ page }) => {
  await page.goto("https://google.com");

  await expect(page.locator("h1")).toHaveText("Example Domain");

  // Wait so Chromatic snapshot captures the change
  await page.waitForTimeout(500);
});
