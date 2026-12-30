import { api } from "../../lib/api";

export type Row = { id: string; title: string; status: string; removed?: boolean; spots: number; waiting: number; filled: number; toReview: number; toPay: number; coverUrl?: string | null };
export const load = async () => {
  const me = await api<{ photos?: boolean; agencies: { agencyId: string; name: string; role: string; about: string; website: string; logoUrl?: string | null }[] }>("agency", "/me");
  const agency = me.agencies[0];
  return { agency, photos: me.photos, campaigns: agency ? (await api<{ items: Row[] }>("agency", `/agencies/${agency.agencyId}/campaigns`)).items : [] };
};

