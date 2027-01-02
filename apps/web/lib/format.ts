/** The one way Fusio writes dates and money: "9 Jan 2027", "\u20b93,000", "\u20b93,000 to \u20b95,000".
 *  No "use client" here, so server pages can use it too. */
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

/** A yyyy-mm-dd day stays that day. A timestamp is read in India. */
export const fmtDate = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", { ...DATE, timeZone: value.length <= 10 ? "UTC" : "Asia/Kolkata" });
export const fmtDateTime = (value: string) =>
  new Date(value).toLocaleString("en-IN", { ...DATE, hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** Paise to rupees. Paise show only when there are any, always as two digits. */
export const inr = (paise: number) =>
  `${paise < 0 ? "-" : ""}\u20b9${(Math.abs(paise) / 100).toLocaleString("en-IN", { minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const inrRange = (min: number, max: number) => (min === max ? inr(max) : `${inr(min)} to ${inr(max)}`);
