"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, isSynced, useLoad, type Me } from "../../../../lib/api";
import { supabase } from "../../../../lib/auth";
import { pushKey, turnOff } from "../../../../lib/push";
import { Pending, useGuest } from "../../load";
import { usePrMode } from "../../../../features/pr-role/api";
import { PushToggle } from "../../push-toggle";
import { DeleteAccount } from "../profile/delete";
import "../../../../features/profile/profile.css";

type Account = Me & { pr?: boolean; agencies: { name: string; role: string; kind?: string }[] };
type Insta = { connection: null | { username: string; needsReconnect: boolean } };

// The two extras may fail without hiding the rest of the page.
const load = async () => {
  const me = await api<Account>("creator", "/me");
  const [insta, kit] = me.creatorProfile ? await Promise.all([api<Insta>("creator", "/me/instagram").catch(() => null), api<{ code: string | null }>("creator", "/me/kit").catch(() => null)]) : [null, null];
  return { me, insta, kit };
};

const Row = ({ label, value, href, action }: { label: string; value: string; href?: string; action?: string }) => (
  <div className="st-row"><span><small>{label}</small><b>{value}</b></span>{href && <Link className="btn btn-ghost btn-sm" href={href} aria-label={`${action}: ${label}`}>{action}</Link>}</div>
);

export default function Settings() {
  const guest = useGuest();
  const { data, error, reload } = useLoad(load);
  const [email, setEmail] = useState("");
  const [alerts, setAlerts] = useState(false);
  const pr = usePrMode(guest === false);
  useEffect(() => {
    void supabase?.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? ""));
    setAlerts(!!pushKey && "PushManager" in window);
  }, []);
  if (guest) return <Pending error="Log in first." retry={() => {}} />;
  if (!data) return <Pending error={error} retry={reload} />;
  const { me, insta, kit } = data;
  const profile = me.creatorProfile;
  const roles = [profile && "Creator", pr.approved && "Approved PR", ...me.agencies.map((a) => `${a.kind === "brand" ? "Brand" : a.kind === "agency" ? "Agency" : "Business"} ${a.role} at ${a.name}`), me.pr && "Agency-invited PR"].filter(Boolean).join(", ");
  const link = insta?.connection;
  const instagram = !insta ? "Could not load"
    : link ? `@${link.username}, ${link.needsReconnect ? "access has ended" : "connected"}`
    : !profile?.instagram ? "Not connected"
    : `@${profile.instagram.replace(/^@/, "")}, not connected${isSynced(profile.followersCheckedOn) ? "" : ". Numbers are self-reported"}`;
  const signOut = () => turnOff("creator").catch(() => {}).then(() => supabase!.auth.signOut()).then(() => location.assign("/login"));
  return (
    <div className="page page-narrow">
      <header className="page-head"><div><h1>Settings</h1></div></header>
      <section className="card col">
        <h2>Account</h2>
        <Row label="Name" value={me.name} {...(profile ? { href: "/profile", action: "Edit" } : {})} />
        <Row label="Email" value={supabase ? email : "Not available with the test sign-in"} />
        <Row label="Role" value={roles || "No role yet"} />
        {profile && (pr.approved
          ? <Row label="PR role" value="Approved. Use the Creator | PR toggle in the header." href="/pr-mode/shortlists" action="Open PR mode" />
          : pr.status?.status === "pending"
            ? <Row label="PR role" value="Pending approval" href="/pr-mode/request" action="See request" />
            : <Row label="PR role" value="Build shortlists and earn commission" href="/pr-mode/request" action="Request PR role" />)}
      </section>
      {alerts && <section className="card col"><h2>Notifications</h2><p>Phone alerts on this device.</p><PushToggle side="creator" /></section>}
      <section className="card col">
        <h2>Privacy</h2>
        {profile && <Row label="Creator card" value="Verified agencies can see it" href="/profile/preview" action="Preview card" />}
        {profile && <Row label="Media kit" value={!kit ? "Could not load" : kit.code ? "On. Anyone with the link can see it" : "Off. No one can see it"} href="/profile/kit" action="Manage media kit" />}
        <Row label="Phone number" value="Shared with a business only when it selects you" />
      </section>
      {profile && <section className="card col"><h2>Instagram</h2><Row label="Connection" value={instagram} href="/profile" action="Manage connection" /></section>}
      <section className="card col">
        <h2>Help and legal</h2>
        <nav className="row st-links" aria-label="Help and legal"><a href="mailto:joinfusio@gmail.com">Email support</a><Link href="/terms">Terms</Link><Link href="/privacy">Privacy policy</Link></nav>
      </section>
      {supabase && <button type="button" className="btn btn-secondary" onClick={() => void signOut()}>Log out</button>}
      <DeleteAccount modal />
    </div>
  );
}
