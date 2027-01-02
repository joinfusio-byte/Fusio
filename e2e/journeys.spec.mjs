import { expect, test } from "@playwright/test";
import { pickDate } from "./pick-date.mjs";

// Changes API data. Desktop and phone run separately, each on a fresh server.
test("apply, shortlist, and see the new status", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dev-creator", "meena"));
  await page.goto("/discover");
  await page.getByLabel("Keyword").fill("restaurant");
  await page.locator(".camp-link").first().click();
  await page.getByRole("button", { name: "Apply now" }).click();
  await page.getByLabel("Your quote").fill("4000");
  await page.getByLabel("Message").fill("Happy to visit on Saturday");
  await page.getByRole("button", { name: "Send application" }).click();
  await expect(page.getByRole("dialog", { name: "Application sent" })).toBeVisible();
  await page.getByRole("button", { name: "Close apply form" }).click();
  await expect(page.getByText("You applied").filter({ visible: true })).toBeVisible();
  await page.goto("/agency/notifications");
  await expect(page.getByRole("link", { name: /Meena .* applied to/ })).toBeVisible();
  await page.goto("/agency/applicants");
  const card = page.getByRole("article").filter({ hasText: "Meena" });
  await card.getByRole("button", { name: "Show more" }).click();
  await expect(card.getByText("Happy to visit on Saturday")).toBeVisible();
  await card.getByRole("button", { name: "Shortlist" }).click();
  await expect(card.getByText("Shortlisted", { exact: true })).toBeVisible();
  await page.goto("/my-campaigns");
  await expect(page.getByText("Shortlisted", { exact: true })).toBeVisible();
});

// Changes API data. Desktop and phone run separately, each on a fresh server.
test("join a community, post and report", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dev-creator", "meena"));
  await page.goto("/communities/salon-makeover");
  await page.getByRole("button", { name: "Join campaign community" }).click();
  await page.getByLabel("Write a post").fill("Which day is the shoot?");
  await page.getByRole("button", { name: "Post", exact: true }).click();
  await expect(page.getByText("Which day is the shoot?")).toBeVisible();
  await page.getByRole("button", { name: "Report" }).click();
  await expect(page.getByRole("status")).toHaveText("Report sent.");
});

test("unknown community shows not found", async ({ page }) => {
  await page.goto("/communities/nope");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

for (const path of ["/home", "/discover", "/campaigns/salon-makeover", "/communities", "/communities/salon-makeover", "/my-campaigns", "/profile", "/agency/new", "/agency/applicants", "/agency/community"]) {
  test(`no sideways scroll on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}

// Reads only. Other tests may add applicants or change a status, so it relies on the two sample creators' numbers.
test("agency filters and compares applicants", async ({ page }) => {
  await page.goto("/agency/applicants");
  const card = (name) => page.getByRole("article").filter({ has: page.getByRole("heading", { name }) });
  const priya = card("Priya (sample)");
  const arun = card("Arun (sample)");
  await priya.getByLabel("Compare").check();
  await arun.getByLabel("Compare").check();
  const comparison = page.getByRole("region", { name: "Comparison" });
  await expect(comparison.getByRole("columnheader")).toHaveText(["Comparison", "Priya (sample)", "Arun (sample)"]);
  // On a phone the filters open in a sheet.
  const filters = page.getByRole("button", { name: /^Filters and sort/ });
  const phone = await filters.isVisible();
  const atLeast = async (value) => {
    if (phone) await filters.click();
    await page.getByLabel("Followers at least").fill(value);
    if (phone) await page.getByRole("button", { name: /^Show \d+ applicants?$/ }).click();
  };
  await atLeast("20000");
  await expect(arun).toBeVisible();
  await expect(priya).toBeHidden();
  await expect(comparison.getByRole("columnheader")).toHaveCount(3);
  await atLeast("99999999");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(priya).toBeVisible();
  await comparison.getByRole("button", { name: "Clear comparison" }).click();
  await expect(comparison).toBeHidden();
});

test("discover filters open as a sheet on phones", { tag: "@phone" }, async ({ page }) => {
  await page.goto("/discover");
  const open = page.getByRole("button", { name: /^Filters/ });
  const sheet = page.getByRole("dialog", { name: "Filters" });
  await expect(page.getByRole("combobox", { name: "Category" })).toBeHidden();
  await open.click();
  // Pay sits in a section that starts closed.
  await sheet.getByText("Pay and deadline").click();
  await sheet.getByLabel("Pays at least ₹").fill("99999999");
  await sheet.getByRole("button", { name: "Show 0 campaigns" }).click();
  await expect(sheet).toBeHidden();
  await expect(open).toHaveAccessibleName("Filters (1)");
  await open.click();
  await sheet.getByRole("button", { name: "Clear all" }).click();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(open).toHaveAccessibleName("Filters");
});

test("new screens: save, notifications and deliverables", async ({ page }) => {
  await page.goto("/home");
  await page.getByRole("button", { name: "Save campaign" }).first().click();
  await page.goto("/profile");
  await page.getByRole("link", { name: /^Notifications/ }).first().click();
  await page.getByRole("link", { name: /You were selected/ }).click();
  await expect(page.getByRole("heading", { name: "Deliverables" })).toBeVisible();
});

test("installable, and shows the offline page without a network", async ({ page, context }) => {
  const manifest = await (await page.request.get("/manifest.webmanifest")).json();
  for (const icon of manifest.icons) expect((await page.request.get(icon.src)).ok()).toBeTruthy();
  await page.goto("/home");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise((r) => navigator.serviceWorker.addEventListener("controllerchange", r, { once: true }));
  });
  await context.setOffline(true);
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "You are offline" })).toBeVisible();
});

// Changes API data. Desktop and phone run separately, each on a fresh server.
test("submit content, ask for changes, approve and mark paid", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dev-creator", "arun"));
  const submit = async (url) => {
    await page.goto("/deliverables");
    await page.getByLabel("Content link").fill(url);
    await page.getByRole("button", { name: /^Send (content|updated) link$/ }).click();
    await expect(page.getByRole("article").filter({ hasText: "Weekend Fashion Edit" }).getByText(/is checking it/)).toBeVisible();
  };
  const card = page.getByRole("article").filter({ hasText: "Arun" }).filter({ hasText: "Weekend Fashion Edit" });
  await submit("https://example.com/first");
  await page.goto("/agency/deliverables");
  await card.getByLabel("What should change?").fill("Show the storefront");
  await card.getByRole("button", { name: "Request changes" }).click();
  await expect(card.getByText("Changes requested")).toBeVisible();
  await page.goto("/deliverables");
  await expect(page.getByText("Show the storefront")).toBeVisible();
  await submit("https://example.com/second");
  await page.goto("/agency/deliverables");
  await card.getByRole("button", { name: "Approve" }).click();
  await card.getByRole("button", { name: "Mark as paid" }).click();
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(card.getByText("Paid", { exact: true })).toBeVisible();
  await page.goto("/deliverables");
  const mine = page.getByRole("article").filter({ hasText: "Weekend Fashion Edit" });
  await mine.getByLabel("Live post link").fill("https://example.com/live");
  await mine.getByRole("button", { name: "Save live post link" }).click();
  await expect(page.getByRole("link", { name: "https://example.com/live" })).toBeVisible();
  await page.goto("/agency/deliverables");
  await expect(card.getByRole("link", { name: "https://example.com/live" })).toBeVisible();
});

// Changes API data. Desktop and phone run separately, each on a fresh server.
test("creator profile is saved and loads again", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dev-creator", "meena"));
  await page.goto("/profile");
  // A closed row on a phone, a step button on desktop.
  const basics = () => page.locator('details[data-step="0"] > summary, .pfs .ob-steps button:has-text("Basics and contact")').filter({ visible: true }).first().click();
  await basics();
  await page.getByLabel("Area", { exact: true }).fill("Gandhipuram");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByRole("status")).toHaveText("Profile saved.");
  await page.reload();
  await basics();
  await expect(page.getByLabel("Area", { exact: true })).toHaveValue("Gandhipuram");
});

// Changes API data. Desktop and phone run separately, each on a fresh server.
test("agency saves a draft, publishes it, and creators see it", async ({ page }) => {
  await page.goto("/agency/new");
  await page.getByLabel("Title").fill("Bakery opening week");
  await page.getByLabel("Area", { exact: true }).fill("Gandhipuram");
  await pickDate(page, "Apply by", new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10));
  await page.getByLabel("Deliverables").fill("1 Reel");
  await page.getByLabel("Description").fill("Visit the shop and post one reel about your visit.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByRole("status")).toContainText("Draft saved");
  await page.goto("/agency/campaigns");
  const card = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Bakery opening week" }) }).filter({ hasText: "Draft" });
  await card.getByRole("button", { name: "Publish" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /confirm|publish/i }).click();
  await expect(page.getByRole("status")).toHaveText("Campaign published.");
  await page.goto("/discover");
  await page.getByLabel("Keyword").fill("Bakery opening week");
  await expect(page.getByRole("heading", { name: "Bakery opening week" })).toBeVisible();
  await page.goto("/agency/campaigns");
  await page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Bakery opening week" }) }).getByRole("button", { name: "Close" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /confirm|close/i }).last().click();
  await expect(page.getByRole("status")).toHaveText("Campaign closed.");
});
