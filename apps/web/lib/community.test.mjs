import test from "node:test";
import assert from "node:assert";
import { canPost, roleFor, tabsFor, visiblePosts } from "./community.ts";

const posts = [{ tab: "Discussion", author: "A" }, { tab: "Selected", author: "B" }, { tab: "Announcements", author: "X", agency: true }, { tab: "Announcements", author: "X", agency: true, pinned: true }];

test("joining is explicit; selection grants the private area", () => {
  assert.equal(roleFor("Shortlisted", false), "visitor");
  assert.equal(roleFor("Shortlisted", true), "member");
  assert.equal(roleFor("Paid", false), "selected");
  assert.equal(roleFor("Rejected", false), "visitor");
});
test("visitors and unselected members cannot read private content", () => {
  assert.deepEqual(tabsFor("visitor"), []);
  assert.equal(visiblePosts(posts, "Discussion", "visitor", []).length, 0);
  assert.equal(visiblePosts(posts, "Selected", "member", []).length, 0);
  assert.equal(visiblePosts(posts, "Selected", "selected", []).length, 1);
});
test("creators cannot post announcements", () => {
  assert.equal(canPost("selected", "Announcements"), false);
  assert.equal(canPost("member", "Q&A"), true);
});
test("blocking hides creators but not the agency; pinned comes first", () => {
  assert.equal(visiblePosts(posts, "Discussion", "member", ["A"]).length, 0);
  const a = visiblePosts(posts, "Announcements", "member", ["X"]);
  assert.equal(a.length, 2);
  assert.equal(a[0].pinned, true);
});

test("agency can remove, pin announcements and answer questions", async () => {
  const { answer, removePost, togglePin } = await import("./community.ts");
  const list = [{ id: "a", tab: "Announcements", author: "X", agency: true, replies: [] }, { id: "q", tab: "Q&A", author: "A", replies: [] }];
  assert.equal(visiblePosts(removePost(list, "q"), "Q&A", "member", []).length, 0);
  assert.equal(removePost(list, "q").length, 2);
  assert.equal(togglePin(list, "a")[0].pinned, true);
  assert.equal(togglePin(list, "q")[1].pinned, undefined);
  assert.equal(answer(list, "q", "X", " Yes ")[1].replies[0].body, "Yes");
  assert.equal(answer(list, "q", "X", "  ")[1].replies.length, 0);
});
