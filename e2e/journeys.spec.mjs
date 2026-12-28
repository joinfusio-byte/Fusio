import { expect, test } from "@playwright/test";

// Changes API data, so it runs once per server start: desktop only.
test("apply, shortlist, and see the new status", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.addInitScript(() => localStorage.setItem("dev-creator", "meena"));
  await page.goto("/home");
  await page.getByLabel("Search campaigns").fill("restaurant");
  await page.getByRole("link", { name: "View and apply" }).click();
  await page.getByLabel("Your quote").fill("4000");
  await page.getByLabel("Message").fill("Happy to visit on Saturday");
  await page.getByRole("button", { name: "Submit application" }).click();
  await expect(page.getByRole("status")).toContainText("You applied");
  await page.goto("/agency/notifications");
  await expect(page.getByRole("link", { name: /Meena .* applied to/ })).toBeVisible();
  await page.goto("/agency/applicants");
  const card = page.getByRole("article").filter({ hasText: "Meena" });
  await expect(card.getByText("Happy to visit on Saturday")).toBeVisible();
  await card.getByRole("button", { name: "Shortlist" }).click();
  await expect(card.getByText("Shortlisted", { exact: true })).toBeVisible();
  await page.goto("/my-campaigns");
  await expect(page.getByText("Shortlisted", { exact: true })).toBeVisible();
});

test("join, then see the agency's answer", async ({ page }) => {
  await page.goto("/communities/new-restaurant-launch");
  await expect(page.getByText("When is payment made?")).toHaveCount(0);
  await page.getByRole("button", { name: "Join campaign community" }).click();
  await expect(page.getByRole("button", { name: "Selected", exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Agency demo" }).click();
  await page.getByRole("link", { name: "Community", exact: true }).click();
  await page.getByRole("button", { name: "Q&A" }).click();
  await page.getByLabel(/^Answer:/).fill("Yes, one guest.");
  await page.getByRole("button", { name: "Answer" }).click();
  await page.getByRole("link", { name: "Creator view" }).click();
  await page.getByRole("link", { name: "Communities" }).click();
  await page.getByRole("link", { name: "Open community" }).first().click();
  await page.getByRole("button", { name: "Q&A" }).click();
  await expect(page.getByText("Yes, one guest.")).toBeVisible();
});

test("selected creator sees the private tab and can report", async ({ page }) => {
  await page.goto("/communities/salon-makeover");
  await expect(page.getByRole("button", { name: "Selected", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Report" }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Spam" }).click();
  await expect(page.getByRole("status")).toContainText("noted");
});

test("unknown community shows not found", async ({ page }) => {
  await page.goto("/communities/nope");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

for (const path of ["/home", "/campaigns/salon-makeover", "/communities", "/communities/salon-makeover", "/my-campaigns", "/profile", "/agency/new", "/agency/applicants", "/agency/community"]) {
  test(`no sideways scroll on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}

test("new screens: save, notifications and deliverables", async ({ page }) => {
  await page.goto("/home");
  await page.getByRole("button", { name: "Save", exact: true }).first().click();
  await page.goto("/profile");
  await page.getByRole("link", { name: "Notifications" }).click();
  await page.getByRole("link", { name: /You were selected/ }).click();
  await page.getByLabel("Content link").fill("https://example.com/reel");
  await page.getByRole("button", { name: "Submit link" }).click();
  await expect(page.getByRole("status")).toContainText("Demo only");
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
