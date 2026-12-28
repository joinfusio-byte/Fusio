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

// Changes API data: desktop only.
test("submit content, ask for changes, approve and mark paid", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.addInitScript(() => localStorage.setItem("dev-creator", "arun"));
  const submit = async (url) => {
    await page.goto("/deliverables");
    await page.getByLabel("Content link").fill(url);
    await page.getByRole("button", { name: "Submit link" }).click();
    await expect(page.getByText("Waiting for review")).toBeVisible();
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
});

// Changes API data: desktop only.
test("creator profile is saved and loads again", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.addInitScript(() => localStorage.setItem("dev-creator", "meena"));
  await page.goto("/profile");
  await page.getByLabel("Area in Coimbatore").fill("Gandhipuram");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByRole("status")).toHaveText("Profile saved.");
  await page.reload();
  await expect(page.getByLabel("Area in Coimbatore")).toHaveValue("Gandhipuram");
});

// Changes API data: desktop only.
test("agency saves a draft, publishes it, and creators see it", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.goto("/agency/new");
  await page.getByLabel("Title").fill("Bakery opening week");
  await page.getByLabel("Area in Coimbatore").fill("Gandhipuram");
  await page.getByLabel("Apply by").fill(new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10));
  await page.getByLabel("Deliverables").fill("1 Reel");
  await page.getByRole("button", { name: "Save draft" }).click();
  const card = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Bakery opening week" }) }).filter({ hasText: "Draft" });
  await card.getByRole("button", { name: "Publish" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /confirm|publish/i }).click();
  await expect(page.getByRole("status")).toHaveText("Campaign published.");
  await page.goto("/home");
  await expect(page.getByRole("heading", { name: "Bakery opening week" })).toBeVisible();
});
