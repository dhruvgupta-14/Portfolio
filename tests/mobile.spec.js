// Phone-sized tests (390×844, touch).
import { test, expect, boot } from "./helpers.js";

test("no section overflows the screen horizontally", async ({ page }) => {
  await boot(page);
  for (const id of ["top", "about", "experience", "projects", "skills", "education", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(900); // let reveal animations settle
    const offenders = await page.evaluate((sectionId) => {
      const vw = window.innerWidth;
      const clipped = (el) => {
        for (let p = el.parentElement; p && p.id !== sectionId; p = p.parentElement) {
          if (/(auto|hidden|scroll|clip)/.test(getComputedStyle(p).overflowX)) return true;
        }
        return false;
      };
      return [...document.querySelectorAll(`#${sectionId} *`)]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.right > vw + 1 && !clipped(el);
        })
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
    }, id);
    expect(offenders, `#${id} overflows`).toEqual([]);
  }
});

test("custom cursor stays off on touch devices", async ({ page }) => {
  await boot(page);
  await expect(page.locator("html")).not.toHaveClass(/has-custom-cursor/);
});

test("hamburger menu opens and navigates", async ({ page }) => {
  await boot(page);
  await page.getByRole("button", { name: "Toggle menu" }).click();
  await page.getByRole("link", { name: /education/ }).click();
  await expect(page.locator("#education h2")).toBeInViewport();
  await expect(page.getByRole("link", { name: /education/ })).toHaveCount(0); // menu closed
});

test("contact lists the phone's mail app first", async ({ page }) => {
  await boot(page);
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.getByLabel("Your message").fill("Hello from my phone");
  await page.getByRole("button", { name: "Draft email" }).click();
  const options = page.getByTestId("send-options");
  await expect(options.locator("a, button")).toHaveText(["Mail app →", "Gmail", "Outlook", "Copy"]);
});
