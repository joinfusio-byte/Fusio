/* global window */
import { expect, test } from "@playwright/test";

// Lets the signed-out test answer a request itself.
test.use({ serviceWorkers: "block" });

// Link preview robots read the page as sent, without running scripts.
const read = async (page, slug) => (await page.request.get(`/campaigns/${slug}`, { headers: { "user-agent": "WhatsApp/2.23" } })).text();

test("a shared campaign link carries its title, pay and area", async ({ page }) => {
  const html = await read(page, "salon-makeover");
  expect(html).toContain('property="og:title" content="Salon Makeover Series - Fusio"');
  expect(html).toContain("\u20b94,000 to \u20b96,000 | Race Course | Kovai Social | Apply by ");
  expect(html).toMatch(/property="og:image" content="http[^"]+\/icon-512\.png"/);
});

test("a draft is not named in a link preview", async ({ page }) => {
  const html = await read(page, "00000000-0000-4000-8000-000000000009");
  expect(html).not.toContain("Unpublished draft");
  expect(html).not.toContain('property="og:title"');
});

// The stand-in login is always signed in, so the refusal a signed-out visitor gets is imitated.
test("a signed-out visitor sees a shared campaign and is asked to sign in", async ({ page }, info) => {
  await page.route("**/api/me/applications**", (route) => route.fulfill({ status: 401, json: { error: { code: "UNAUTHENTICATED", message: "Sign in first." } } }));
  await page.goto("/campaigns/salon-makeover");
  await expect(page.getByRole("heading", { name: "Salon Makeover Series" })).toBeVisible();
  // On a phone the links are in the sheet that the bottom button opens.
  if (info.project.name === "phone") await page.getByRole("button", { name: "Log in to apply" }).click();
  await expect(page.getByRole("link", { name: "Log in to apply" })).toHaveAttribute("href", "/login?next=/campaigns/salon-makeover");
  await expect(page.getByRole("link", { name: "Open community" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Report/ })).toHaveCount(0);
});

// The share menu and the clipboard are replaced, so nothing opens on the computer running the test.
test("the share button gives the campaign link", async ({ page }, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: async (data) => { window.shared = data.url; }, configurable: true });
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text) => { window.shared = text; } }, configurable: true });
  });
  await page.goto("/campaigns/salon-makeover");
  // The desktop summary card repeats the button.
  await page.getByRole("button", { name: "Share" }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Copy link" }).click();
  await expect.poll(() => page.evaluate(() => window.shared)).toBe("http://localhost:3111/campaigns/salon-makeover");
  if (info.project.name === "desktop") await expect(page.getByRole("status").filter({ hasText: "Link copied." })).toBeVisible();
});

test("the admin lists show campaigns and users", async ({ page }) => {
  await page.goto("/admin");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Users" }).click();
  await expect(page.getByRole("heading", { name: "Users", exact: true })).toBeVisible();
  await expect(page.locator(".fl-table tbody tr").first()).toBeVisible();
  await page.getByRole("button", { name: "Campaigns", exact: true }).click();
  await expect(page.locator(".fl-table tbody th").filter({ hasText: "Salon Makeover Series" })).toBeVisible();
});

// SEARCH_INDEXING is not set for tests.
test("search engines are asked not to list pages before launch", async ({ page }) => {
  for (const path of ["/home", "/campaigns/salon-makeover", "/admin"]) expect(await (await page.request.get(path)).text()).toContain('name="robots" content="noindex');
  expect(await (await page.request.get("/sitemap.xml")).text()).not.toContain("<loc>");
  expect(await (await page.request.get("/robots.txt")).text()).not.toContain("Sitemap:");
});
