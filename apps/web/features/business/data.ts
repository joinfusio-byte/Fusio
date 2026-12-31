import { api } from "../../lib/api";

export type Row = { id: string; title: string; status: string; removed?: boolean; spots: number; waiting: number; applied?: number; shortlisted?: number; filled: number; toReview: number; toPay: number; coverUrl?: string | null; brandId?: string | null; brandName?: string | null; assignedAgencyId?: string | null; assignmentStatus?: string; brandBudgetPaise?: number | null; prOn?: boolean; deadline?: string; deliverables?: string; city?: string; area?: string; postBy?: string | null; minPaise?: number; maxPaise?: number; payType?: string; barter?: string };
export type Assignment = { id: string; title: string; status: string; deadline: string; brandName: string | null; assignmentStatus: string; brandBudgetPaise: number | null };
export type Assignable = { id: string; name: string; category: string };
export const load = async () => {
  const me = await api<{ photos?: boolean; agencies: { agencyId: string; kind?: string; name: string; role: string; about: string; website: string; logoUrl?: string | null; category?: string; approvalStatus?: string; rejectionReason?: string | null; panLast4?: string | null; panSeen?: boolean; proofUploaded?: boolean; plan?: string }[] }>("agency", "/me");
  const agency = me.agencies[0];
  const campaigns = agency ? (await api<{ items: Row[] }>("agency", `/agencies/${agency.agencyId}/campaigns`)).items : [];
  const assignments = agency?.kind === "agency" ? (await api<{ items: Assignment[] }>("agency", `/agencies/${agency.agencyId}/assignments`).catch(() => ({ items: [] as Assignment[] }))).items : [];
  const assignable = agency?.kind === "brand" ? (await api<{ items: Assignable[] }>("agency", "/agencies/assignable").catch(() => ({ items: [] as Assignable[] }))).items : [];
  return { agency, photos: me.photos, campaigns, assignments, assignable };
};
