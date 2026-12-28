/* global window */
import { expect, test } from "@playwright/test";

test("each page gets a new script nonce, and inline scripts are not allowed", async ({ page }) => {
  const scripts = async () => {
    const header = (await page.request.get("/home")).headers()["content-security-policy"] ?? "";
    return header.split("; ").find((part) => part.startsWith("script-src")) ?? "";
  };
  const first = await scripts();
  expect(first).toContain("'nonce-");
  expect(first).not.toContain("unsafe-inline");
  expect(await scripts()).not.toBe(first);
});

test("the policy blocks nothing the app needs", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => {
    window.blocked = [];
    document.addEventListener("securitypolicyviolation", (e) => window.blocked.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  for (const path of ["/home", "/discover", "/login", "/privacy", "/agency/applicants", "/communities/nope"]) {
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    // The theme script is the app's own inline script.
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await page.evaluate(() => window.blocked), path).toEqual([]);
  }
  // Typing only changes the page if the app's scripts ran.
  await page.goto("/home");
  await page.getByLabel("Search campaigns").fill("zzz");
  await expect(page.getByRole("heading", { name: "No campaigns match" })).toBeVisible();
});
