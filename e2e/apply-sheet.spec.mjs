import { expect, test } from "@playwright/test";

// Reads only: nothing is sent, so it can run beside the other tests.
test("apply sheet: keyboard, focus trap, Escape and inline checks", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dev-creator", "meena"));
  await page.goto("/campaigns/salon-makeover");
  const opener = page.getByRole("button", { name: "Apply now" });
  await opener.focus();
  await page.keyboard.press("Enter");
  const sheet = page.getByRole("dialog", { name: "Apply for this campaign" });
  await expect(sheet.getByLabel("Your quote")).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.click();
  await sheet.getByLabel("Your quote").fill("");
  await sheet.getByLabel("Delivery days").fill("91");
  await sheet.getByRole("button", { name: "Submit application" }).click();
  await expect(sheet.getByText("Enter your quote in rupees")).toBeVisible();
  await expect(sheet.getByText("Enter a number of days from 1 to 90.")).toBeVisible();
  await expect(sheet.getByLabel("Your quote")).toBeFocused();

  const inside = () => page.evaluate(() => !!document.activeElement?.closest("dialog[open]"));
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab");
    expect(await inside()).toBeTruthy();
  }
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Shift+Tab");
    expect(await inside()).toBeTruthy();
  }
  await sheet.getByRole("button", { name: "Close apply form" }).click();
  await expect(sheet).toBeHidden();
});
