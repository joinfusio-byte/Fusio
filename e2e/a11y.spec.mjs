import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const paths = ["/", "/home", "/discover", "/campaigns/salon-makeover", "/communities", "/communities/salon-makeover", "/my-campaigns", "/profile", "/profile/preview", "/profile/passport", "/profile/kit", "/profile/invoices", "/kit/AAAAAAAAAAAAAAAA", "/saved", "/notifications", "/deliverables", "/onboarding", "/admin", "/admin/lists", "/admin/options", "/agency", "/agency/new", "/agency/applicants", "/agency/community", "/agency/deliverables", "/agency/notifications", "/login", "/signup", "/forgot", "/reset"];

for (const theme of ["light"]) {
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
  const link = page.locator(".camp-link").first();
  // The skip link comes first and jumps past the header and side menu.
  const skip = page.getByRole("link", { name: "Skip to content" });
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  for (let i = 0; i < 30 && !(await link.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  expect(await link.evaluate((el) => { const s = getComputedStyle(el.classList.contains("camp-link") ? el.closest(".camp") : el); return s.outlineStyle !== "none" || s.boxShadow !== "none"; })).toBeTruthy();
});

for (const theme of ["light"]) {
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
    await expect(page.getByRole("group", { name: /^Step \d of 8/ }).first()).toBeVisible();
    await check();
    await page.goto("/discover");
    await page.getByLabel("Keyword").fill("zzz");
    await expect(page.getByRole("heading", { name: "No campaigns match" })).toBeVisible();
    await check();
  });
}

// --- Keyboard / reflow additions (P2/P3) ---

test("keyboard: tabbing /home never lands on a positive tabindex and focus stays visible", async ({ page }) => {
  await page.goto("/home");
  await page.waitForLoadState("networkidle");
  const seen = [];
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      // A campaign link draws its ring around the whole card.
      const s = getComputedStyle(el.classList.contains("camp-link") ? el.closest(".camp") : el);
      return {
        tag: el.tagName,
        tabindex: el.getAttribute("tabindex"),
        visibleRing: s.outlineStyle !== "none" || s.boxShadow !== "none",
      };
    });
    if (info) seen.push(info);
  }
  expect(seen.length).toBeGreaterThan(3);
  expect(seen.filter((x) => Number(x.tabindex) > 0)).toEqual([]);
  // Links/buttons must show a ring; text inputs may show it via border instead.
  expect(seen.filter((x) => ["A", "BUTTON"].includes(x.tag) && !x.visibleRing)).toEqual([]);
});

test("keyboard: Escape closes the confirm dialog and returns focus to its opener", async ({ page }) => {
  await page.goto("/agency/applicants");
  const opener = page.getByRole("button", { name: "Reject" }).first();
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(opener).toBeFocused();
});

test("keyboard: Shift+Tab from the skip link does not trap focus", async ({ page }) => {
  await page.goto("/home");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(skip).not.toBeFocused();
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
});

test("accessible: /discover reflows at 320px without sideways scroll (WCAG 1.4.10)", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/discover");
  await page.waitForLoadState("networkidle");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});
