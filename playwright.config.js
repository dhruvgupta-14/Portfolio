import { defineConfig } from "@playwright/test";

// Runs against the Vite dev server (React dev warnings are surfaced as test failures)
// using the locally installed Google Chrome, so no browser download is needed.
// Test the live site instead with:  BASE_URL=https://dhruvgupta1404.vercel.app npm test
const PORT = 4180;
const BASE_URL = process.env.BASE_URL;

export default defineConfig({
  testDir: "tests",
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  use: { baseURL: BASE_URL || `http://localhost:${PORT}`, channel: "chrome", headless: true },
  webServer: BASE_URL
    ? undefined
    : {
        command: `npx vite --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: false,
        timeout: 60_000,
      },
  projects: [
    { name: "unit", testMatch: /unit\.spec\.js/ },
    { name: "desktop", testMatch: /site\.spec\.js/, use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      testMatch: /mobile\.spec\.js/,
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
});
