import { expect, test } from "@playwright/test";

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
