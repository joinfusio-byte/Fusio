import { expect, test } from "@playwright/test";

// These change API data. Desktop and phone run separately, each on a fresh server. They use their own campaigns and agency, so other tests are left alone.
// Blocking the service worker lets the sign-up test change the stand-in user on requests.
test.use({ serviceWorkers: "block" });

const as = (user) => ({ "x-dev-user": user });
import { pickDate } from "./pick-date.mjs";

const later = () => new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10);
// The creator preview beside the form is an article too, so it is left out.
const campaign = (page, title) => page.locator("article:not(.campaign)").filter({ has: page.getByRole("heading", { name: title, exact: true }) });

async function saveDraft(page, title) {
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Area", { exact: true }).fill("Gandhipuram");
  await pickDate(page, "Apply by", later());
  await page.getByLabel("Deliverables").fill("1 Reel");
  await page.getByLabel("Description").fill("Visit the shop and post one reel about your visit.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByRole("status")).toContainText("Draft saved");
  await page.locator(".p8-tabs").getByRole("button", { name: "Your campaigns" }).click();
  await expect(campaign(page, title)).toBeVisible();
}

async function publish(page, title) {
  await page.locator(".p8-tabs").getByRole("button", { name: "Your campaigns" }).click();
  await campaign(page, title).getByRole("button", { name: "Publish" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirm" }).click();
}

test("a draft can be edited until it is published", async ({ page }) => {
  await page.goto("/agency/new");
  await saveDraft(page, "E2E draft");

  await campaign(page, "E2E draft").getByRole("button", { name: "Edit" }).click();
  await expect(page.getByLabel("Title")).toHaveValue("E2E draft");
  await page.getByLabel("Title").fill("E2E draft edited");
  await page.getByLabel("Deliverables").fill("2 Reels");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status")).toContainText("Draft saved");
  await page.locator(".p8-tabs").getByRole("button", { name: "Your campaigns" }).click();
  await expect(campaign(page, "E2E draft edited")).toBeVisible();
  await expect(campaign(page, "E2E draft")).toHaveCount(0);

  // The change was saved, and cancelling empties the form.
  await page.reload();
  await campaign(page, "E2E draft edited").getByRole("button", { name: "Edit" }).click();
  await expect(page.getByLabel("Deliverables")).toHaveValue("2 Reels");
  await page.getByRole("button", { name: "Cancel editing" }).click();
  await expect(page.getByLabel("Title")).toHaveValue("");

  await publish(page, "E2E draft edited");
  await expect(page.getByRole("status")).toHaveText("Campaign published.");
  await expect(campaign(page, "E2E draft edited").getByRole("button", { name: "Edit" })).toHaveCount(0);
});

test("a new agency can publish only after an admin verifies it", async ({ page }) => {
  // No stand-in agency user is without an agency, and a creator cannot register one, so a user with neither does.
  await page.route("**/api/**", (route) => {
    const headers = route.request().headers();
    return route.continue(headers["x-dev-user"] === "owner" ? { headers: { ...headers, ...as("newcomer") } } : {});
  });
  await page.goto("/agency/new");
  await page.getByLabel("Agency name").fill("E2E Meena Media");
  await page.getByLabel("Area", { exact: true }).fill("Peelamedu");
  await page.getByLabel("Phone or WhatsApp").fill("+919876543210");
  await page.getByRole("button", { name: "Register" }).click();
  await page.getByRole("button", { name: "Save a draft campaign" }).click();
  await saveDraft(page, "E2E first campaign");
  await publish(page, "E2E first campaign");
  // Next.js has its own hidden alert, so this picks the message on the page.
  await expect(page.locator("p.msg[role=alert]")).toBeVisible();
  await expect(campaign(page, "E2E first campaign").getByText("Draft", { exact: true })).toBeVisible();

  await page.goto("/admin");
  await page.getByRole("button", { name: /^Checks/ }).click();
  const waiting = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "E2E Meena Media" }) });
  await waiting.getByRole("button", { name: "Verify" }).click();
  await expect(waiting).toHaveCount(0);

  await page.goto("/agency/new");
  await publish(page, "E2E first campaign");
  await expect(page.getByRole("status")).toHaveText("Campaign published.");
});

// The suspended account is "outsider", which no other test signs in as, so tests running alongside are not stopped.
test("an admin dismisses, removes and suspends from reports, and a suspended account can only read", async ({ page }) => {
  const send = async (user, path, data) => {
    const res = await page.request.post(`/api${path}`, { headers: as(user), data });
    expect(res.ok(), `${path}: ${await res.text()}`).toBeTruthy();
    return res.json().catch(() => null);
  };
  const me = await (await page.request.get("/api/me", { headers: as("owner") })).json();
  const { id } = await send("owner", `/agencies/${me.agencies[0].agencyId}/campaigns`, { description: "A complete test campaign description.", deliverables: "1 reel", title: "E2E reports", area: "Gandhipuram", minPaise: 100000, maxPaise: 200000, spots: 2, deadline: later() });
  await send("owner", `/campaigns/${id}/publish`);
  await send("arun", `/campaigns/${id}/join`);
  await send("meena", `/campaigns/${id}/join`);
  await send("outsider", `/campaigns/${id}/join`);
  const bodies = ["Report to dismiss", "Report to remove", "Report to suspend"];
  for (const body of bodies) await send(body === "Report to suspend" ? "outsider" : "arun", `/campaigns/${id}/posts`, { type: "discussion", body });
  const inRoom = async () => (await (await page.request.get(`/api/campaigns/${id}/community`, { headers: as("owner") })).json()).posts;
  for (const post of await inRoom()) await send("meena", `/posts/${post.id}/report`, { reason: "E2E reason" });

  await page.goto("/admin");
  await page.getByRole("button", { name: /^Reports/ }).click();
  const [dismissed, removed, suspended] = bodies.map((body) => page.getByRole("article").filter({ hasText: body }));
  await dismissed.getByRole("button", { name: "Dismiss" }).click();
  await expect(dismissed).toHaveCount(0);
  await removed.getByRole("button", { name: "Remove post" }).click();
  await expect(removed).toHaveCount(0);
  await suspended.getByRole("button", { name: "Suspend author" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirm" }).click();
  await expect(suspended).toHaveCount(0);
  // Only the dismissed post is still in the community.
  expect((await inRoom()).map((p) => p.body)).toEqual(["Report to dismiss"]);

  // The suspended account can still read, but nothing it sends is saved.
  const write = () => page.request.post(`/api/campaigns/${id}/posts`, { headers: as("outsider"), data: { type: "discussion", body: "From the API" } });
  const refused = await write();
  expect(refused.status()).toBe(403);
  expect((await refused.json()).error.code).toBe("SUSPENDED");
  expect((await page.request.get(`/api/campaigns/${id}/community`, { headers: as("outsider") })).ok()).toBeTruthy();

  const theirs = await page.context().newPage();
  await theirs.route("**/api/**", (route) => route.continue({ headers: { ...route.request().headers(), ...as("outsider") } }));
  await theirs.goto(`/communities/${id}`);
  await expect(theirs.getByRole("article").filter({ hasText: "Report to dismiss" })).toBeVisible();
  await theirs.getByLabel("Write a post").fill("While suspended");
  await theirs.getByRole("button", { name: "Post", exact: true }).click();
  await expect(theirs.getByRole("status")).toHaveText("Your account is suspended. Contact Fusio support.");
  expect((await inRoom()).map((p) => p.body)).toEqual(["Report to dismiss"]);

  const account = page.getByRole("article").filter({ hasText: "Other Agency Owner" }).filter({ has: page.getByRole("button", { name: "Lift suspension" }) });
  await account.getByRole("button", { name: "Lift suspension" }).click();
  await expect(account).toHaveCount(0);
  expect((await write()).ok()).toBeTruthy();
});
