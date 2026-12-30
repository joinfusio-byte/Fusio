import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const paths = ["/", "/home", "/discover", "/campaigns/salon-makeover", "/communities", "/communities/salon-makeover", "/my-campaigns", "/profile", "/profile/preview", "/profile/passport", "/profile/kit", "/profile/invoices", "/kit/AAAAAAAAAAAAAAAA", "/saved", "/notifications", "/deliverables", "/onboarding", "/admin", "/admin/lists", "/admin/options", "/agency", "/agency/new", "/agency/applicants", "/agency/community", "/agency/deliverables", "/agency/notifications", "/login", "/signup", "/forgot", "/reset"];

for (const theme of ["light", "dark"]) {
  for (const path of paths) {
    test(`accessible: ${path} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto(path);
      // Check the loaded page. A button that is still enabling looks faded and fails the contrast rule.
      await page.waitForLoadState("networkidle");
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
    });
  }
}

test("keyboard reaches a campaign with a visible focus ring", async ({ page }) => {
  await page.goto("/home");
  const link = page.getByRole("link", { name: "View details" }).first();
  // The skip link comes first and jumps past the header and side menu.
  const skip = page.getByRole("link", { name: "Skip to content" });
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  for (let i = 0; i < 30 && !(await link.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  expect(await link.evaluate((el) => { const s = getComputedStyle(el); return s.outlineStyle !== "none" || s.boxShadow !== "none"; })).toBeTruthy();
});

for (const theme of ["light", "dark"]) {
  test(`accessible: open confirm dialog (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/agency/applicants");
    await page.getByRole("button", { name: "Reject" }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).include("dialog[open]").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });

  test(`accessible: open filter sheet (${theme})`, { tag: "@phone" }, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/discover");
    await page.getByRole("button", { name: /^Filters/ }).click();
    await expect(page.getByRole("dialog", { name: "Filters" })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).include("dialog[open]").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });

  test(`accessible: status tracker and empty state (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    const check = async () => expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations.map((v) => v.id)).toEqual([]);
    await page.goto("/my-campaigns");
    await expect(page.getByRole("list", { name: "Application status" }).first()).toBeVisible();
    await check();
    await page.goto("/home");
    await page.getByLabel("Search campaigns").fill("zzz");
    await expect(page.getByRole("heading", { name: "No campaigns match" })).toBeVisible();
    await check();
  });
}
