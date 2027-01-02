"use client";
// Approved-PR role (a creator hat, toggled in the header) — frontend contract:
//   GET  /pr-role/status            -> { status, reason }
//   POST /pr-role/request           { justification, agenciesWorked, whatsapp }
//   GET  /pr-role/shortlists        POST /pr-role/shortlists
//   POST /pr-role/shortlists/:id/rows | /send     GET /pr-role/shortlists/:id/export
//   POST /pr-role/consents/:rowId/decide  GET /pr-role/consents
//   GET  /pr-role/commission        POST /pr-role/campaigns (Circle only)
//   GET  /pr-role/admin/requests         POST /pr-role/admin/requests/:id/review
// List shapes are normalised here so pages never guess at wrappers.
import { useCallback, useEffect, useState } from "react";
import { api, apiText } from "../../lib/api";
import { inr } from "../../lib/format";

export type PrRoleStatus = "none" | "pending" | "approved" | "rejected";
export type PrStatus = { status: PrRoleStatus; reason?: string | null };
export type PrMode = "creator" | "pr";

const MODE_KEY = "fusio-pr-mode";
const MODE_EVENT = "fusio-pr-mode-change";
const STATUS_EVENT = "fusio-pr-status-change";

export const readMode = (): PrMode => {
  try { return localStorage.getItem(MODE_KEY) === "pr" ? "pr" : "creator"; } catch { return "creator"; }
};
export function writeMode(mode: PrMode) {
  try { localStorage.setItem(MODE_KEY, mode); } catch { /* private mode: the event still updates this tab */ }
  dispatchEvent(new CustomEvent<PrMode>(MODE_EVENT, { detail: mode }));
}

// One status read per tab, shared by header, avatar menu and page guards.
let cached: Promise<PrStatus> | undefined;
export function prStatus(force = false): Promise<PrStatus> {
  if (force) cached = undefined;
  cached ??= api<PrStatus>("creator", "/pr-role/status")
    .then((r) => ({ status: (["none", "pending", "approved", "rejected"] as const).includes(r?.status) ? r.status : "none", reason: r?.reason ?? (r as {profile?:{reviewReason?:string}})?.profile?.reviewReason ?? null }))
    .catch(() => { cached = undefined; return { status: "none" as const, reason: null }; });
  return cached;
}
export function refreshPrStatus() {
  return prStatus(true).then((s) => { dispatchEvent(new CustomEvent<PrStatus>(STATUS_EVENT, { detail: s })); return s; });
}

/** Header state: approval + the Creator|PR mode this tab is wearing. */
export function usePrMode(enabled = true) {
  const [status, setStatus] = useState<PrStatus>();
  const [mode, setModeState] = useState<PrMode>("creator");
  useEffect(() => {
    setModeState(readMode());
    const onMode = (e: Event) => setModeState((e as CustomEvent<PrMode>).detail);
    const onStatus = (e: Event) => setStatus((e as CustomEvent<PrStatus>).detail);
    const onStorage = (e: StorageEvent) => { if (e.key === MODE_KEY) setModeState(readMode()); };
    addEventListener(MODE_EVENT, onMode);
    addEventListener(STATUS_EVENT, onStatus);
    addEventListener("storage", onStorage);
    return () => { removeEventListener(MODE_EVENT, onMode); removeEventListener(STATUS_EVENT, onStatus); removeEventListener("storage", onStorage); };
  }, []);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    void prStatus().then((s) => { if (live) setStatus(s); });
    return () => { live = false; };
  }, [enabled]);
  const setMode = useCallback((next: PrMode) => { setModeState(next); writeMode(next); }, []);
  return { status, approved: status?.status === "approved", mode, setMode };
}

type Raw = Record<string, unknown>;
const raw = (v: unknown): Raw => (v && typeof v === "object" ? (v as Raw) : {});
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v : undefined);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
/** Accepts a bare array or { items | shortlists | consents | requests | rows: [...] }. */
export const listOf = (v: unknown, ...keys: string[]): Raw[] => {
  if (Array.isArray(v)) return v.map(raw);
  const o = raw(v);
  for (const k of [...keys, "items", "data"]) if (Array.isArray(o[k])) return (o[k] as unknown[]).map(raw);
  return [];
};

export type ShortlistRow = {
  id: string; creatorId?: string; name: string; instagram?: string;
  quotePaise?: number; paymentDetails?: string; consent: string;
};
export type Shortlist = {
  id: string; title: string; status?: string; agencyId?: string; agencyName?: string;
  externalAgencyName?: string; externalWhatsapp?: string;
  commissionPayer?: "creator" | "brand"; commissionBps?: number; commissionAmountPaise?: number;
  rows: ShortlistRow[]; createdAt?: string; sentAt?: string;
};

const toRow = (r: Raw): ShortlistRow => ({
  id: String(r.id ?? r.rowId ?? ""),
  creatorId: str(r.creatorId),
  name: str(r.name) ?? str(r.creatorName) ?? "Creator",
  instagram: str(r.instagram)?.replace(/^@/, ""),
  quotePaise: num(r.quotePaise),
  paymentDetails: str(r.paymentDetails),
  consent: str(r.consentStatus) ?? str(r.consent) ?? str(r.decision) ?? str(r.status) ?? "pending",
});
const toShortlist = (s: Raw): Shortlist => ({
  id: String(s.id ?? ""),
  title: str(s.title) ?? "Untitled shortlist",
  status: str(s.status),
  agencyId: str(s.agencyId),
  agencyName: str(s.agencyName) ?? str(raw(s.agency).name),
  externalAgencyName: str(s.externalAgencyName),
  externalWhatsapp: str(s.externalWhatsapp),
  commissionPayer: s.commissionPayer === "brand" ? "brand" : s.commissionPayer === "creator" ? "creator" : undefined,
  commissionBps: num(s.commissionBps),
  commissionAmountPaise: num(s.commissionAmountPaise),
  rows: listOf(s.rows ?? s.creators, "rows", "creators").map(toRow),
  createdAt: str(s.createdAt),
  sentAt: str(s.sentAt),
});

export const loadShortlists = () =>
  api<unknown>("creator", "/pr-role/shortlists").then((r) => listOf(r, "shortlists").map(toShortlist).filter((s) => s.id));

export type Consent = {
  rowId: string; shortlistTitle?: string; agencyName?: string; prName?: string;
  quotePaise?: number; paymentDetails?: string; consent: string; createdAt?: string;
};
export const loadConsents = () =>
  api<unknown>("creator", "/pr-role/consents").then((r) =>
    listOf(r, "consents").map((c): Consent => ({
      rowId: String(c.rowId ?? c.id ?? ""),
      shortlistTitle: str(c.shortlistTitle) ?? str(raw(c.shortlist).title),
      agencyName: str(c.agencyName) ?? str(c.externalAgencyName),
      prName: str(c.prName) ?? str(raw(c.pr).name),
      quotePaise: num(c.quotePaise),
      paymentDetails: str(c.paymentDetails),
      consent: str(c.consentStatus) ?? str(c.consent) ?? str(c.decision) ?? str(c.status) ?? "pending",
      createdAt: str(c.createdAt),
    })).filter((c) => c.rowId));

export type Commission = {
  expectedPaise: number; earnedPaise: number; totalPaise: number;
  items: { id: string; label: string; amountPaise?: number; status?: string; createdAt?: string }[];
};
export const loadCommission = () =>
  api<unknown>("creator", "/pr-role/commission").then((r): Commission => {
    const o = raw(r);
    const totals = raw(o.totals); const expected = num(o.expectedPaise) ?? num(totals.commissionPaise) ?? 0;
    const earned = num(o.earnedPaise) ?? 0;
    return {
      expectedPaise: expected,
      earnedPaise: earned,
      totalPaise: num(o.totalPaise) ?? num(o.totalCommissionPaise) ?? expected + earned,
      items: listOf(r, "items", "entries", "rows").map((i, at) => ({
        id: String(i.id ?? at),
        label: str(i.title) ?? str(i.shortlistTitle) ?? str(i.creatorName) ?? str(i.name) ?? "Commission",
        amountPaise: num(i.amountPaise) ?? num(i.commissionPaise) ?? num(i.commissionAmountPaise),
        status: str(i.status) ?? str(i.state),
        createdAt: str(i.createdAt),
      })),
    };
  });

export type PrRequest = {
  id: string; name: string; email?: string; instagram?: string;
  justification?: string; agenciesWorked?: string; whatsapp?: string;
  status: string; reason?: string; createdAt?: string;
};
export const loadPrRequests = () =>
  api<unknown>("admin", "/pr-role/admin/requests").then((r) =>
    listOf(r, "requests").map((q): PrRequest => ({
      id: String(q.userId ?? q.id ?? ""),
      name: str(q.name) ?? str(raw(q.user).name) ?? str(raw(q.creator).name) ?? "Creator",
      email: str(q.email) ?? str(raw(q.user).email),
      instagram: str(q.instagram)?.replace(/^@/, ""),
      justification: str(q.justification),
      agenciesWorked: str(q.agenciesWorked),
      whatsapp: str(q.whatsapp),
      status: str(q.status) ?? "pending",
      reason: str(q.reason),
      createdAt: str(q.createdAt),
    })).filter((q) => q.id));

/** CSV may arrive as a file body or as { csv }. Either way it downloads as one file. */
export async function downloadShortlistCsv(shortlist: Shortlist) {
  const text = await apiText("creator", `/pr-role/shortlists/${shortlist.id}/export`);
  let csv = text;
  try { const parsed = JSON.parse(text) as { csv?: string }; if (parsed.csv) csv = parsed.csv; } catch { /* plain CSV body */ }
  const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), {
    href: url,
    download: `${shortlist.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "shortlist"}.csv`,
  });
  a.click();
  URL.revokeObjectURL(url);
}

/** WhatsApp share for an agency outside Fusio. Payment details are never put in the message. */
export function whatsappShare(shortlist: Shortlist): string | undefined {
  const digits = (shortlist.externalWhatsapp ?? "").replace(/\D/g, "");
  if (digits.length < 10) return undefined;
  const lines = [
    `Hi${shortlist.externalAgencyName ? ` ${shortlist.externalAgencyName}` : ""}, here is the creator shortlist "${shortlist.title}" from Fusio.`,
    ...shortlist.rows.map((r) => `- ${r.name}${r.instagram ? ` (@${r.instagram})` : ""}${r.quotePaise != null ? `: ${inr(r.quotePaise)}` : ""}`),
    "Payment details stay hidden until each creator approves sharing them.",
  ];
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export const consentLabel = (consent: string) =>
  consent === "approved" ? "Creator approved sharing"
    : consent === "declined" || consent === "rejected" ? "Creator declined"
    : "Waiting for creator consent";

export const rupeesToPaise = (value: string) => {
  const n = Number(value);
  return value.trim() && Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : undefined;
};

export type PrCampaign = {
  id: string; title: string; status: string; deadline?: string; deliverables?: string;
  city?: string; area?: string; minPaise?: number; maxPaise?: number; payType?: string; barter?: string;
  spots?: number; filled?: number; applicants?: number; circles: string[];
};
/** The PR's own Circle-only campaigns (never Discover). */
export const loadPrCampaigns = () =>
  api<unknown>("creator", "/pr-role/campaigns").then((r) =>
    listOf(r, "campaigns").map((c): PrCampaign => ({
      id: String(c.id ?? ""), title: str(c.title) ?? "Untitled campaign", status: str(c.status) ?? "draft",
      deadline: str(c.deadline), deliverables: str(c.deliverables), city: str(c.city), area: str(c.area),
      minPaise: num(c.minPaise), maxPaise: num(c.maxPaise), payType: str(c.payType), barter: str(c.barter),
      spots: num(c.spots), filled: num(c.filled), applicants: num(c.applicants),
      circles: listOf(c.circles, "circles").map((x) => str(x.name) ?? "").filter(Boolean),
    })).filter((c) => c.id));
