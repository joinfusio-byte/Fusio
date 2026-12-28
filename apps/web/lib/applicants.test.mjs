import test from "node:test";
import assert from "node:assert";
import { canPick, comparedApplicants, markedApplicants, noFilters, shownApplicants } from "./applicants.ts";

const row = (id, status, niche, followers, quotePaise, avgViews, engagementRate) => ({ id, status, niche, followers, quotePaise, avgViews, engagementRate });
const list = [
  row("a", "Applied", "Food", 12000, 400000, 3000, 4.5),
  row("b", "Shortlisted", "Beauty", 8000, 0, null, null),
  row("c", "Rejected", "Food", 25000, 500100, 9000, 0),
  row("d", "Applied", "Food", 5000, 250000, undefined, undefined),
];
const shown = (filters) => shownApplicants(list, { ...noFilters, ...filters }).map((a) => a.id).join("");

test("no filters keeps everyone in the order given", () => {
  assert.equal(shown({}), "abcd");
});
test("status and niche filters combine", () => {
  assert.equal(shown({ status: "Applied" }), "ad");
  assert.equal(shown({ niche: "Food" }), "acd");
  assert.equal(shown({ status: "Rejected", niche: "Beauty" }), "");
});
test("limits include the exact value, and the quote is typed in rupees", () => {
  assert.equal(shown({ followers: "12000" }), "ac");
  assert.equal(shown({ quote: "5000" }), "abd");
  assert.equal(shown({ quote: "5001" }), "abcd");
  assert.equal(shown({ quote: "0" }), "b");
});
test("an engagement minimum leaves out people who gave none, but keeps a real zero", () => {
  assert.equal(shown({ engagement: "0" }), "ac");
  assert.equal(shown({ engagement: "4.5" }), "a");
});
test("sorting puts missing numbers last and does not change the list given", () => {
  assert.equal(shown({ sort: "quote" }), "bdac");
  assert.equal(shown({ sort: "followers" }), "cabd");
  assert.equal(shown({ sort: "views" }), "cabd");
  assert.equal(shown({ sort: "engagement" }), "acbd");
  assert.equal(list.map((a) => a.id).join(""), "abcd");
});
test("comparison follows the ticking order, skips unknown ids and stops at three", () => {
  assert.deepEqual(comparedApplicants(list, ["c", "gone", "a"]).map((a) => a.id), ["c", "a"]);
  assert.equal(canPick(["a", "b"], "c"), true);
  assert.equal(canPick(["a", "b", "c"], "d"), false);
  assert.equal(canPick(["a", "b", "c"], "a"), true);
});
test("a bulk action reaches only ticked, open applicants that are on screen", () => {
  const onScreen = shownApplicants(list, { ...noFilters, niche: "Food" });
  assert.deepEqual(markedApplicants(onScreen, ["a", "b", "c"]).map((a) => a.id), ["a"]);
});
