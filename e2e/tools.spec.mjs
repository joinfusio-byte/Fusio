import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Changes API data, as the sample creator with no applications.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dev-creator", "meena"));
});

async function accessible(page) {
  for (const colorScheme of ["light"]) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
  }
}
const confirm = (page) => page.getByRole("dialog").getByRole("button", { name: "Confirm", exact: true }).click();

test("an empty Work Passport points to campaigns", async ({ page }) => {
  await page.goto("/profile/passport");
  await expect(page.getByRole("heading", { level: 1, name: "Work Passport" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Find campaigns" })).toBeVisible();
  await accessible(page);
});

test("turn the media kit on, open it and turn it off", async ({ page }) => {
  await page.goto("/profile/kit");
  await page.getByRole("button", { name: "Turn on media kit" }).click();
  const link = await page.getByLabel("Your link").inputValue();
  await accessible(page);
  await page.goto(link);
  await expect(page.getByRole("heading", { level: 1, name: "Meena (sample)" })).toBeVisible();
  await accessible(page);
  await page.goto("/profile/kit");
  await page.getByRole("button", { name: "Turn off", exact: true }).click();
  await confirm(page);
  await expect(page.getByRole("status")).toHaveText("Media kit is off.");
  await page.goto(link);
  await expect(page.getByRole("heading", { level: 1, name: "This media kit is not available" })).toBeVisible();
});

test("make an invoice and cancel it", async ({ page }) => {
  await page.goto("/profile/invoices");
  // With no invoices yet, the form opens from the Create button.
  const create = page.getByRole("button", { name: "Create invoice" });
  await create.or(page.getByLabel("What the invoice is for")).first().waitFor();
  if (await create.isVisible()) await create.click();
  await page.getByLabel("Bill to (brand name and address)").fill("E2E Brand");
  await page.getByLabel("What the invoice is for").fill("1 reel");
  await page.getByLabel("Amount (₹, before any GST)").fill("1000");
  await page.getByRole("button", { name: "Make invoice" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /^Invoice \d+$/ })).toBeVisible();
  await accessible(page);
  await page.getByRole("button", { name: "Cancel invoice" }).click();
  await confirm(page);
  await expect(page.getByText("CANCELLED", { exact: true })).toBeVisible();
});

test("join a circle, post and leave", async ({ page }) => {
  await page.goto("/circles");
  await accessible(page);
  await page.getByRole("button", { name: "Join #travelopportunities" }).click();
  await page.getByRole("link", { name: "Open #travelopportunities" }).click();
  await page.getByLabel("Write a post").fill("Hello from the browser test");
  await page.getByRole("button", { name: "Post", exact: true }).click();
  await expect(page.getByText("Hello from the browser test")).toBeVisible();
  await accessible(page);
  await page.getByRole("button", { name: "Leave circle" }).click();
  await expect(page.getByRole("heading", { name: "Join to read and post" })).toBeVisible();
});
