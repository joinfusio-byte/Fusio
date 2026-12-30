import { expect, test } from "@playwright/test";

// These change API data. Desktop and phone run separately, each on a fresh server. Each test makes its own campaign, so other tests do not see its posts.
// Tests in one file run one after another, which matters because a block covers both people everywhere.

const owner = { "x-dev-user": "owner" };

async function publishCampaign(page, title) {
  const me = await (await page.request.get("/api/me", { headers: owner })).json();
  const deadline = new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10);
  const made = await page.request.post(`/api/agencies/${me.agencies[0].agencyId}/campaigns`, { headers: owner, data: { title, area: "Gandhipuram", minPaise: 100000, maxPaise: 200000, spots: 2, deliverables: "1 Reel", description: "Visit the shop and post one reel about your visit.", deadline } });
  expect(made.ok(), await made.text()).toBeTruthy();
  const { id } = await made.json();
  expect((await page.request.post(`/api/campaigns/${id}/publish`, { headers: owner })).ok()).toBeTruthy();
  return id;
}

/** Switches the stand-in creator. The first call must come after a page of the app is open. */
async function asCreator(page, name, path) {
  if (page.url() === "about:blank") await page.goto("/privacy");
  await page.evaluate((n) => localStorage.setItem("dev-creator", n), name);
  await page.goto(path);
}

async function post(page, text) {
  await page.getByLabel("Write a post").fill(text);
  await page.getByRole("button", { name: "Post", exact: true }).click();
  await expect(page.getByRole("article").filter({ hasText: text })).toBeVisible();
}

async function asAgency(page, title) {
  await page.goto("/agency/community");
  await page.getByRole("combobox", { name: /^Campaign/ }).click();
  await page.getByRole("option", { name: title, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
}

test("votes on a question, and the agency accepts an answer", async ({ page }) => {
  const title = "E2E questions";
  const id = await publishCampaign(page, title);
  const room = `/communities/${id}`;
  const question = page.getByRole("article").filter({ hasText: "Is parking available?" });
  const up = question.getByRole("button", { name: "Upvote" });
  const score = (n) => question.getByRole("group", { name: `Votes: ${n}`, exact: true });

  await asCreator(page, "priya", room);
  await page.getByRole("button", { name: "Join campaign community" }).click();
  await page.getByRole("button", { name: "Q&A" }).click();
  await post(page, "Is parking available?");
  await up.click();
  await expect(score(1)).toBeVisible();
  await expect(up).toHaveAttribute("aria-pressed", "true");
  // Pressing the same vote again takes it back.
  await up.click();
  await expect(score(0)).toBeVisible();
  await question.getByRole("button", { name: "Downvote" }).click();
  await expect(score(-1)).toBeVisible();
  await up.click();
  await expect(score(1)).toBeVisible();

  await asCreator(page, "arun", room);
  await page.getByRole("button", { name: "Join campaign community" }).click();
  await page.getByRole("button", { name: "Q&A" }).click();
  await up.click();
  await expect(score(2)).toBeVisible();
  await question.getByRole("textbox", { name: "Reply" }).fill("Yes, behind the shop.");
  await question.getByRole("button", { name: "Reply", exact: true }).click();
  await expect(question.getByText("Yes, behind the shop.")).toBeVisible();
  await expect(question.getByRole("button", { name: "Accept answer" })).toHaveCount(0);

  await asAgency(page, title);
  await page.getByRole("button", { name: "Q&A" }).click();
  await question.getByRole("button", { name: "Accept answer" }).click();
  await expect(question.getByText("Accepted answer")).toBeVisible();
  await question.getByRole("button", { name: "Remove accepted mark" }).click();
  await expect(question.getByText("Accepted answer")).toHaveCount(0);
  await question.getByRole("button", { name: "Accept answer" }).click();
  await expect(question.getByText("Accepted answer")).toBeVisible();

  await asCreator(page, "priya", room);
  await page.getByRole("button", { name: "Q&A" }).click();
  await expect(question.getByText("Accepted answer")).toBeVisible();
});

test("blocking hides two creators from each other until unblocked", async ({ page }) => {
  const title = "E2E blocking";
  const id = await publishCampaign(page, title);
  const room = `/communities/${id}`;
  const fromPriya = page.getByRole("article").filter({ hasText: "Priya was here" });
  const fromArun = page.getByRole("article").filter({ hasText: "Arun was here" });

  await asCreator(page, "priya", room);
  await page.getByRole("button", { name: "Join campaign community" }).click();
  await post(page, "Priya was here");
  await asCreator(page, "arun", room);
  await page.getByRole("button", { name: "Join campaign community" }).click();
  await post(page, "Arun was here");

  await asCreator(page, "priya", room);
  await fromArun.getByRole("button", { name: "Block", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByRole("status")).toHaveText("Blocked.");
  await expect(fromArun).toHaveCount(0);

  // The other side is hidden too, and is not told.
  await asCreator(page, "arun", room);
  await expect(fromArun).toBeVisible();
  await expect(fromPriya).toHaveCount(0);

  // The agency still sees both.
  await asAgency(page, title);
  await expect(fromPriya).toBeVisible();
  await expect(fromArun).toBeVisible();

  await asCreator(page, "priya", "/communities");
  const blocked = page.getByRole("article").filter({ has: page.getByRole("button", { name: "Unblock" }) });
  await expect(blocked).toContainText("Arun (sample)");
  await blocked.getByRole("button", { name: "Unblock" }).click();
  await expect(blocked).toHaveCount(0);
  await page.goto(room);
  await expect(fromArun).toBeVisible();
});

test("a paused campaign is hidden and takes no applications until resumed", async ({ page }) => {
  const title = "E2E pause";
  const id = await publishCampaign(page, title);
  const mine = page.getByRole("article").filter({ has: page.getByRole("heading", { name: title }) });
  const findAsCreator = async () => {
    await page.goto("/discover");
    await page.getByLabel("Keyword").fill(title);
  };

  await findAsCreator();
  await expect(mine).toBeVisible();

  await page.goto("/agency/new#yours");
  await mine.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("status")).toHaveText("Campaign paused.");
  await expect(mine.getByText("Paused", { exact: true })).toBeVisible();
  await findAsCreator();
  await expect(page.getByRole("heading", { name: "No campaigns match" })).toBeVisible();
  const refused = await page.request.post(`/api/campaigns/${id}/applications`, { headers: { "x-dev-user": "arun" }, data: { quotePaise: 150000 } });
  expect(refused.ok()).toBeFalsy();

  await page.goto("/agency/new#yours");
  await mine.getByRole("button", { name: "Resume" }).click();
  await expect(page.getByRole("status")).toHaveText("Campaign resumed.");
  await findAsCreator();
  await expect(mine).toBeVisible();
});
