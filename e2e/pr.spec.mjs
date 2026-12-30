import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Changes API data. It makes its own campaign, so other tests are left alone.
// Blocking the service worker lets the test change the stand-in user on requests.
test.use({ serviceWorkers: "block" });

const owner = { "x-dev-user": "owner" };

async function accessible(page) {
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
  }
}

test("invite a PR, build the shortlist, approve and confirm", async ({ page }) => {
  // The web app has no PR stand-in user, so creator requests are sent as the sample PR.
  await page.route("**/api/**", (route) => {
    const headers = route.request().headers();
    return route.continue(headers["x-dev-user"] === "priya" ? { headers: { ...headers, "x-dev-user": "pr" } } : {});
  });
  const me = await (await page.request.get("/api/me", { headers: owner })).json();
  const deadline = new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10);
  const made = await page.request.post(`/api/agencies/${me.agencies[0].agencyId}/campaigns`, { headers: owner, data: { title: "E2E shortlist", area: "Gandhipuram", minPaise: 100000, maxPaise: 200000, spots: 2, deadline, deliverables: "1 Reel", description: "Visit the shop and post one reel about your visit.", prOn: true } });
  expect(made.ok(), await made.text()).toBeTruthy();
  const { id } = await made.json();
  expect((await page.request.post(`/api/campaigns/${id}/publish`, { headers: owner })).ok()).toBeTruthy();

  const review = `/agency/pr/${id}`;
  await page.goto(review);
  await page.getByLabel("Commission % (added on top of each quote)").fill("10");
  await page.getByLabel("Total budget").fill("20000");
  await page.getByRole("button", { name: "Create invite link" }).click();
  const link = await page.getByLabel("Send this link.").inputValue();

  await page.goto(link);
  await accessible(page);
  await page.getByRole("button", { name: "Accept invite" }).click();
  await page.getByRole("link", { name: "Open sheet" }).click();

  const handle = page.getByLabel("Instagram ID");
  await handle.fill("e2e.outsider");
  await page.getByRole("button", { name: "Find" }).click();
  await page.getByLabel("Name", { exact: true }).fill("E2E Outsider");
  await page.getByLabel("Quote (₹)", { exact: true }).fill("1000");
  await page.getByRole("button", { name: "Add to sheet" }).click();
  await expect(page.getByRole("status")).toHaveText("Added. Not linked to a Fusio profile.");

  await handle.fill("meena.sample");
  await page.getByRole("button", { name: "Find" }).click();
  await page.getByRole("button", { name: "Add Meena (sample)" }).click();
  await expect(page.getByRole("status")).toHaveText("Added with their Fusio profile.");
  const quote = page.getByLabel("Quote in rupees for Meena (sample)");
  await quote.fill("1500");
  await quote.blur();
  await expect(page.getByRole("status")).toHaveText("Quote saved.");
  await accessible(page);
  await page.getByRole("button", { name: "Send for approval (2)" }).click();
  await expect(page.getByRole("status")).toHaveText("Sent 2 for approval.");

  await page.goto(review);
  for (const name of ["E2E Outsider", "Meena (sample)"]) {
    const row = page.locator(".pr-table tbody tr").filter({ hasText: name });
    await row.getByRole("button", { name: /^Approve/ }).click();
    await expect(row.getByText("Approved", { exact: true })).toBeVisible();
  }
  await accessible(page);
  await page.getByRole("button", { name: "Confirm selection" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("0 selected, 1 waiting to apply, 1 need to join, 0 need approval again.");
});
