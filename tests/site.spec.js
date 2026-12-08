// Desktop end-to-end tests. Every test also asserts a clean browser console (see helpers.js).
import { test, expect, boot, term } from "./helpers.js";
import { profile, projects } from "../src/data/profile.js";

test.describe("boot & layout", () => {
  test("boot screen shows, skips on key press, and the page renders", async ({ page }) => {
    await boot(page);
    await expect(page.locator("#top h1")).toContainText(profile.name);
    for (const id of ["about", "experience", "projects", "skills", "education", "contact"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
  });

  test("backtick pressed during boot does not open the terminal", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("`");
    await expect(page.locator("#top h1")).toBeVisible();
    await expect(page.getByTestId("terminal")).toHaveCount(0);
  });

  test("custom cursor is enabled for mouse users", async ({ page }) => {
    await boot(page);
    await expect(page.locator("html")).toHaveClass(/has-custom-cursor/);
    await page.mouse.move(400, 300);
    await expect(page.locator(".cursor-dot")).toHaveCSS("opacity", "1");
  });

  test("nav links scroll to their section and highlight", async ({ page }) => {
    await boot(page);
    await page.locator("header").getByRole("link", { name: /projects/ }).click();
    await expect(page.locator("#projects h2")).toBeInViewport();
  });

  test("resume link points to a real PDF", async ({ page, request }) => {
    await boot(page);
    const href = await page.locator("header").getByRole("link", { name: /resume/ }).getAttribute("href");
    expect(href).toBe(profile.resume);
    const res = await request.get(href);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("pdf");
  });

  test("social links use the current profile URLs", async ({ page }) => {
    await boot(page);
    await expect(page.getByRole("link", { name: "LinkedIn" }).first()).toHaveAttribute("href", profile.linkedin);
    await expect(page.getByRole("link", { name: "GitHub" }).first()).toHaveAttribute("href", profile.github);
  });
});

test.describe("projects & skills", () => {
  test("project filters show the right number of cards", async ({ page }) => {
    await boot(page);
    const section = page.locator("#projects");
    await section.scrollIntoViewIfNeeded();
    const cards = section.locator("article");
    const count = (cat) => projects.filter((p) => p.category === cat).length;

    await expect(cards).toHaveCount(projects.length);
    await section.getByRole("button", { name: "LLMs & Agents" }).click();
    await expect(cards).toHaveCount(count("llm"));
    await section.getByRole("button", { name: "ML & Data" }).click();
    await expect(cards).toHaveCount(count("ml"));
    await section.getByRole("button", { name: "Quant & Econometrics" }).click();
    await expect(cards).toHaveCount(count("quant"));
    await section.getByRole("button", { name: "All" }).click();
    await expect(cards).toHaveCount(projects.length);
  });

  test("skill cluster filter narrows the chip list", async ({ page }) => {
    await boot(page);
    const section = page.locator("#skills");
    await section.scrollIntoViewIfNeeded();
    const chip = (name) => section.locator("span", { hasText: new RegExp(`^${name}$`) });
    await expect(chip("Python")).toHaveCount(1);
    await section.getByRole("button", { name: "Econometrics" }).click();
    await expect(chip("Stata")).toHaveCount(1);
    await expect(chip("Python")).toHaveCount(0);
    await section.getByRole("button", { name: "all", exact: true }).click();
    await expect(chip("Python")).toHaveCount(1);
  });
});

test.describe("terminal", () => {
  test.beforeEach(async ({ page }) => {
    await boot(page);
    await page.getByRole("button", { name: "Open terminal", exact: true }).click();
    await expect(page.locator("[data-terminal-input]")).toBeFocused();
  });

  test("help lists commands", async ({ page }) => {
    await term(page, "help");
    await expect(page.getByTestId("terminal")).toContainText("ask <question>");
  });

  test("ask retrieves the right document", async ({ page }) => {
    await term(page, "ask garch volatility");
    await expect(page.getByTestId("terminal")).toContainText("projects/inflation-garch");
  });

  test("ask with no match explains what to try", async ({ page }) => {
    await term(page, "ask qwzxv");
    await expect(page.getByTestId("terminal")).toContainText("no relevant context found");
  });

  test("project details and bad index", async ({ page }) => {
    await term(page, "project 1");
    await expect(page.getByTestId("terminal")).toContainText(projects[0].title);
    await term(page, "project 99");
    await expect(page.getByTestId("terminal")).toContainText(`usage: project <1-${projects.length}>`);
  });

  test("unknown command, ls and cat", async ({ page }) => {
    const t = page.getByTestId("terminal");
    await term(page, "foobar");
    await expect(t).toContainText("command not found: foobar");
    await term(page, "ls");
    await expect(t).toContainText("skills.json");
    await term(page, "cat nope.txt");
    await expect(t).toContainText("No such file");
  });

  test("goto scrolls the page", async ({ page }) => {
    await term(page, "goto education");
    await expect(page.locator("#education h2")).toBeInViewport();
  });

  test("tab completion and history", async ({ page }) => {
    const input = page.locator("[data-terminal-input]");
    await input.fill("neo");
    await input.press("Tab");
    await expect(input).toHaveValue("neofetch ");
    await input.press("Enter");
    await term(page, "whoami");
    await input.press("ArrowUp");
    await expect(input).toHaveValue("whoami");
    await input.press("ArrowUp");
    await expect(input).toHaveValue("neofetch");
    await input.press("ArrowDown");
    await input.press("ArrowDown");
    await expect(input).toHaveValue("");
  });

  test("clear empties output; exit, Esc and backtick close it", async ({ page }) => {
    const t = page.getByTestId("terminal");
    await term(page, "help");
    await term(page, "clear");
    await expect(t).not.toContainText("available commands");

    await term(page, "exit");
    await expect(t).toHaveCount(0);

    await page.keyboard.press("`");
    await expect(t).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(t).toHaveCount(0);
  });
});

test.describe("contact", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  test.beforeEach(async ({ page }) => {
    await boot(page);
    await page.locator("#contact").scrollIntoViewIfNeeded();
  });

  test("send button is disabled until there is a real message", async ({ page }) => {
    const send = page.getByRole("button", { name: "Draft email" });
    await expect(send).toBeDisabled();
    await page.getByLabel("Your message").fill("   \n  ");
    await expect(send).toBeDisabled();
    await page.getByLabel("Your message").fill("hi");
    await expect(send).toBeEnabled();
  });

  test("typing a backtick in the message does not open the terminal", async ({ page }) => {
    await page.getByLabel("Your message").pressSequentially("code `x`");
    await expect(page.getByLabel("Your message")).toHaveValue("code `x`");
    await expect(page.getByTestId("terminal")).toHaveCount(0);
  });

  test("drafts the email with correct Gmail / Outlook / mail-app links and copy", async ({ page }) => {
    const message = "Hi Dhruv! Rate? 50% + bonus #1 & more 😀\nSecond line";
    await page.getByLabel("Your name").fill("Priya Sharma");
    await page.getByLabel("Your message").fill(message);
    await page.getByRole("button", { name: "Draft email" }).click();

    const options = page.getByTestId("send-options");
    await expect(options).toBeVisible();
    await expect(options.locator("a, button")).toHaveText(["Gmail →", "Outlook", "Mail app", "Copy"]);

    const body = `${message}\n\n- Priya Sharma`;
    const gmail = new URL(await options.getByRole("link", { name: /Gmail/ }).getAttribute("href"));
    expect(gmail.searchParams.get("to")).toBe(profile.email);
    expect(gmail.searchParams.get("su")).toBe("Portfolio: hello from Priya Sharma");
    expect(gmail.searchParams.get("body")).toBe(body);
    await expect(options.getByRole("link", { name: /Gmail/ })).toHaveAttribute("target", "_blank");

    const outlook = new URL(await options.getByRole("link", { name: "Outlook" }).getAttribute("href"));
    expect(outlook.searchParams.get("body")).toBe(body);

    const mailto = await options.getByRole("link", { name: "Mail app" }).getAttribute("href");
    expect(mailto.startsWith(`mailto:${profile.email}?subject=`)).toBe(true);

    await options.getByRole("button", { name: "Copy" }).click();
    await expect(options.getByRole("button", { name: "Copied ✓" })).toBeVisible();
    // Windows turns LF into CRLF on the system clipboard; compare normalised text
    const clip = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, "\n");
    expect(clip).toBe(`To: ${profile.email}\nSubject: Portfolio: hello from Priya Sharma\n\n${body}`);

    // the visitor's message is echoed in the chat
    await expect(page.locator("#contact")).toContainText("Second line");
  });

  test("ctrl+enter drafts too, and the message is capped at 2000 chars", async ({ page }) => {
    const box = page.getByLabel("Your message");
    await box.fill("x".repeat(2100));
    await expect(box).toHaveValue("x".repeat(2000));
    await expect(page.locator("#contact")).toContainText("2000/2000");
    await box.press("Control+Enter");
    await expect(page.getByTestId("send-options")).toBeVisible();
  });

  test("copy email button copies the address", async ({ page }) => {
    await page.locator("#contact").getByRole("button", { name: "copy", exact: true }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(profile.email);
  });
});
