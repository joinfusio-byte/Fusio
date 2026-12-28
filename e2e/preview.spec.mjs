import { expect, test } from "@playwright/test";

// Lets the signed-out test answer a request itself.
test.use({ serviceWorkers: "block" });

// Link preview robots read the page as sent, without running scripts.
const read = async (page, slug) => (await page.request.get(`/campaigns/${slug}`, { headers: { "user-agent": "WhatsApp/2.23" } })).text();

test("a shared campaign link carries its title, pay and area", async ({ page }) => {
  const html = await read(page, "salon-makeover");
  expect(html).toContain('property="og:title" content="Salon Makeover Series - Fusio"');
  expect(html).toContain("\u20b94,000-\u20b96,000 | Race Course | Kovai Social | Apply by ");
  expect(html).toMatch(/property="og:image" content="http[^"]+\/icon-512\.png"/);
});

test("a draft is not named in a link preview", async ({ page }) => {
  const html = await read(page, "00000000-0000-4000-8000-000000000009");
  expect(html).not.toContain("Unpublished draft");
  expect(html).not.toContain('property="og:title"');
});

// The stand-in login is always signed in, so the refusal a signed-out visitor gets is imitated.
test("a signed-out visitor sees a shared campaign and is asked to sign in", async ({ page }) => {
  await page.route("**/api/me/applications**", (route) => route.fulfill({ status: 401, json: { error: { code: "UNAUTHENTICATED", message: "Sign in first." } } }));
  await page.goto("/campaigns/salon-makeover");
  await expect(page.getByRole("heading", { name: "Salon Makeover Series" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in to apply" })).toHaveAttribute("href", "/login?next=/campaigns/salon-makeover");
  await expect(page.getByRole("link", { name: "Campaign community" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Report/ })).toHaveCount(0);
});
