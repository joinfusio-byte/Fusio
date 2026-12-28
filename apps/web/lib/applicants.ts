// Filtering, sorting and comparison rules for the agency's applicant list. No imports, so Node can test it.
export const BULK_MAX = 30; // Kept under the API limit of 60 writes a minute.
export const COMPARE_MAX = 3;
export const noFilters = { status: "", niche: "", followers: "", engagement: "", quote: "", sort: "" };
export type ApplicantFilters = typeof noFilters;

type Row = { id: string; status: string; niche: string; followers: number; quotePaise: number; avgViews?: number | null; engagementRate?: number | null };

export const isOpen = (a: { status: string }) => a.status === "Applied" || a.status === "Shortlisted";

/** A new list: filtered, then sorted. Missing numbers fail a minimum and sort last. The quote limit is typed in rupees. */
export function shownApplicants<T extends Row>(list: T[], f: ApplicantFilters): T[] {
  const shown = list.filter((a) => (!f.status || a.status === f.status) && (!f.niche || a.niche === f.niche)
    && (!f.followers || a.followers >= Number(f.followers)) && (!f.engagement || (a.engagementRate ?? -1) >= Number(f.engagement)) && (!f.quote || a.quotePaise <= Number(f.quote) * 100));
  if (f.sort === "quote") shown.sort((a, b) => a.quotePaise - b.quotePaise);
  if (f.sort === "views") shown.sort((a, b) => (b.avgViews ?? -1) - (a.avgViews ?? -1));
  if (f.sort === "engagement") shown.sort((a, b) => (b.engagementRate ?? -1) - (a.engagementRate ?? -1));
  if (f.sort === "followers") shown.sort((a, b) => b.followers - a.followers);
  return shown;
}

/** In the order they were ticked. Taken from the whole list, so a filter does not empty the comparison. */
export const comparedApplicants = <T extends { id: string }>(list: T[], picked: string[]): T[] =>
  picked.map((id) => list.find((a) => a.id === id)).filter((a): a is T => !!a);

export const canPick = (picked: string[], id: string) => picked.includes(id) || picked.length < COMPARE_MAX;

/** Only ticked applicants that are on screen are changed, so a filter never hides part of an action. */
export const markedApplicants = <T extends { id: string; status: string }>(shown: T[], ticked: string[]): T[] =>
  shown.filter((a) => isOpen(a) && ticked.includes(a.id));
