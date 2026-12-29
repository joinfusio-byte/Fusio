/** Picks a day in the app's own calendar. The date is yyyy-mm-dd. */
export async function pickDate(page, label, date) {
  await page.getByRole("button", { name: new RegExp(`^${label}`) }).click();
  const calendar = page.getByRole("dialog", { name: `${label} calendar` });
  const day = calendar.locator(`[data-date="${date}"]`);
  for (let i = 0; i < 24 && !(await day.count()); i++) await calendar.getByRole("button", { name: "Next month" }).click();
  await day.click();
}
