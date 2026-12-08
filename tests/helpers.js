import { test as base, expect } from "@playwright/test";

// Every browser test fails if the page logs an error/warning or throws.
export const test = base.extend({
  page: async ({ page }, use) => {
    const problems = [];
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      const text = m.text();
      if (/fonts\.(googleapis|gstatic)\.com/.test(text)) return; // offline font loads are not our bug
      if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${text}`);
    });
    await use(page);
    expect(problems, "browser console should be clean").toEqual([]);
  },
});
export { expect };

export async function boot(page) {
  await page.goto("/");
  // first load can be slow while the dev server compiles for several browsers at once
  await expect(page.getByText("press any key or click to skip")).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press("Shift");
  await expect(page.locator("#top h1")).toBeVisible();
}

export async function term(page, cmd) {
  const input = page.locator("[data-terminal-input]");
  await input.fill(cmd);
  await input.press("Enter");
}
