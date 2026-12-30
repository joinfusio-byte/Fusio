// Run from the project root:  node install-page3.mjs
// Edits your current files. If any has changed since fusio-now.zip, nothing is written.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const A = "apps/web/app/(app)/", out = {};
const read = (f) => { const old = f.startsWith(A) ? path.join("backup-page3", f.slice(A.length)) : ""; return fs.readFileSync(old && fs.existsSync(old) ? old : f, "utf8").replace(/\r\n/g, "\n"); };
const stop = (m) => { console.error("Stopped, nothing changed: " + m); process.exit(1); };
const same = (f, hash) => { const s = read(A + f); if (crypto.createHash("sha256").update(s).digest("hex") !== hash) stop(f + " is different from the copy I edited."); return s; };
const swap = (s, a, b) => { if (!s.includes(a)) stop("expected text not found: " + a.slice(0, 60)); return s.replace(a, () => b); };
if (fs.existsSync("packages/db/migrations/0041_agency_contact.sql")) stop("already installed.");

out["p3.tsx"] = `import type { ReactNode } from "react";
import "./p3.css";

const paths = {
  creator: <><rect x="2" y="6" width="20" height="14" rx="3" /><path d="m10 10 5 3-5 3zM8 6l2.5-3M14 6l2.5-3" /></>,
  brand: <path d="M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9M3 9l2-4h14l2 4a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM9.500 20v-5h5v5" />,
  agency: <><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c.8-3.400 3.400-5 6.500-5s5.700 1.600 6.500 5M16.500 15.200c2.600.2 4.400 1.700 5 4.800" /><circle cx="17.500" cy="9" r="2.800" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2.500" /><path d="m3.500 7 8.500 6 8.500-6" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
};
export const Icon = ({ name }: { name: keyof typeof paths }) => <span className={"p3-icon p3-" + name} aria-hidden><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg></span>;

export function P3({ note, children }: { note: string; children: ReactNode }) {
  return (<div className="p3">
    <div className="p3-head"><span className="p3-logo">fus<b>io</b></span><span>{note}</span></div>
    <div className="p3-body">{children}</div>
  </div>);
}
`;

let s = same("welcome/page.tsx", "7f65649cef6282c0721005bcb4a8869215c0e080d109ce2b62ae064f3c8f480d");
s = swap(s, 'import { useEffect } from "react";', 'import { useEffect, useState } from "react";\nimport { Icon, P3 } from "../p3";');
s = swap(s, 'const load = ()', 'const cards = [\n  ["creator", "Creator", "Set up your profile and apply to campaigns.", "/onboarding", "creator"],\n  ["brand", "Brand / local business", "Register your business and publish campaigns once it is verified.", "/agency/new?as=brand", "brand"],\n  ["agency", "Agency", "Register your agency and publish campaigns once it is verified.", "/agency/new", "agency"],\n] as const;\n\nconst load = ()');
s = swap(s, '  const { data, error, reload }', '  const [pick, setPick] = useState("creator");\n  const { data, error, reload }');
out["welcome/page.tsx"] = s.slice(0, s.indexOf("  return (<>")) + `  return (<P3 note="Quick connections. Real collaborations.">
    <div className="p3-welcome">
      <p className="p3-kicker">Paid &amp; barter · Coimbatore first</p>
      <h1>How will you<br />use <mark>Fusio?</mark></h1>
      <p className="p3-sub">Pick the one that fits you today. You can always add the other side later.</p>
      <div className="p3-cards">{cards.map(([id, name, text, href, word]) => (
        <section key={id} className={pick === id ? "p3-card on" : "p3-card"} onClick={() => setPick(id)} onFocus={() => setPick(id)}>
          <Icon name={id} />
          <h2>{name}</h2>
          <p>{text}</p>
          <Link className="p3-btn" href={href}>Continue as {word}</Link>
        </section>
      ))}</div>
      <p className="p3-sub">Invited to an agency team? Open your invite link again.</p>
    </div>
  </P3>);
}
`;

s = same("join/page.tsx", "ef96f112692fbc781598c5ff3f8f729877874d99e3ea72ff26dc9b9fb5e0fe4c");
s = swap(s, 'import { api } from "../../../lib/api";', 'import { api } from "../../../lib/api";\nimport { Icon, P3 } from "../p3";');
out["join/page.tsx"] = s.slice(0, s.indexOf("  return (\n")) + `  return (<P3 note="Team invite">
    <div className="p3-box p3-join">
      {state.done ? <><Icon name="check" /><h1>You have joined.</h1><p className="p3-sub" role="status">You are now part of the agency team. Campaigns, drafts and creator applications are shared with your team.</p><Link className="p3-btn" href="/agency/team">See the team</Link></> : <>
        <Icon name="mail" />
        <h1>Join an agency</h1>
        <p className="p3-sub">You have been invited to join an agency team on Fusio. Sign in first. If you had to sign in, open the invite link again.</p>
        {state.failed && <p role="alert" className="msg err">{state.failed}</p>}
        <button type="button" className="p3-btn" disabled={state.busy} aria-busy={state.busy} onClick={join}>{state.busy ? "Accepting" : "Accept invite"}</button>
      </>}
    </div>
  </P3>);
}
`;

out["onboarding/page.tsx"] = swap(swap(same("onboarding/page.tsx", "443a6c56b1b65830331bfa98fbe3052cb89de44bd951fd3b0d0a01dc091433ff"), 'import { ProfileForm }', 'import { P3 } from "../p3";\nimport { ProfileForm }'), '<ProfileForm title="Set up your creator profile" />', '<P3 note="Creator onboarding"><ProfileForm rail title="Set up your creator profile" /></P3>');

s = same("agency/new/page.tsx", "c2c36549477d978b97f6dd1005ba122357f024a6bcbbc1493964c216169ba192");
const from = s.indexOf("  if (!agency) return ("), to = s.indexOf("  const canCreate");
s = s.slice(0, from) + `  const isBrand = kind === "brand";
  if (!agency) return (<P3 note="For brands & agencies">
    <p className="p3-kicker">Publish campaigns in Coimbatore</p>
    <h1>{isBrand ? "Register your business" : "Register your agency"}</h1>
    <p className="p3-sub">You can save drafts straight away. Publishing needs verification.</p>
    <div className="p3-register">
      {registered ? <div className="p3-box">
        <Icon name="check" />
        <h2>{isBrand ? "Business registered." : "Agency registered."}</h2>
        <p className="p3-sub" role="status">Save your first campaign draft now. We will verify your details, and publishing opens once verification is complete.</p>
        <button type="button" className="p3-btn" onClick={reload}>Save a draft campaign</button>
      </div> : <form className="p3-box col" onSubmit={(e) => {
        e.preventDefault();
        if (sending) return;
        const field = new FormData(e.currentTarget);
        const value = (n: string) => String(field.get(n) ?? "").trim();
        setSending(true);
        setResult(undefined);
        api("agency", "/agencies", "POST", { name: value("name"), area: value("area"), phone: value("phone"), kind })
          .then(() => setRegistered(true), (x: Error) => setResult({ ok: false, text: x.message }))
          .finally(() => setSending(false));
      }}>
        <span className="p3-label">Business type</span>
        <div className="p3-seg" role="group" aria-label="Business type">{([["agency", "Agency"], ["brand", "Brand / local business"]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>{label}</button>)}</div>
        <label>{isBrand ? "Brand or business name" : "Agency name"}<input className="input" name="name" autoComplete="organization" placeholder="e.g. Bright Media" required maxLength={80} /></label>
        <label>Area in Coimbatore<input className="input" name="area" placeholder="e.g. Peelamedu" required maxLength={80} /></label>
        <label>Phone or WhatsApp<input className="input" name="phone" type="tel" autoComplete="tel" placeholder="+91 " required maxLength={20} /></label>
        <p className="p3-sub">Used for verification. Not shown publicly.</p>
        <p className="p3-note">You can save drafts straight away. Publishing needs verification — it keeps creators safe from fake campaigns.</p>
        {result && <p role="alert" className="msg err">{result.text}</p>}
        <button className="p3-btn" disabled={sending} aria-busy={sending}>{sending ? "Registering" : "Register"}</button>
      </form>}
      <aside className="p3-box p3-steps"><h2>What happens next</h2><ol>
        {[["Register", "Tell us who you are — takes a minute."], ["Save drafts", "Draft campaigns straight away, pay and deliverables included."], ["Verification", "We check your business before anything goes live."], ["Publish", "Verified publishers can publish and choose creators."]].map(([head, text], i) =>
          <li key={head} className={registered && !i ? "done" : ""}><b>{head}</b>{text}</li>)}
      </ol></aside>
    </div>
  </P3>);
` + s.slice(to);
s = swap(s, "  if (!data) return <Pending", "  const [registered, setRegistered] = useState(false);\n  const [sending, setSending] = useState(false);\n  if (!data) return <Pending");
out["agency/new/page.tsx"] = swap(s, '"use client";\n', '"use client";\nimport { Icon, P3 } from "../../p3";\n');

s = same("profile/form.tsx", "55d685d0fd1fb4212a7f1457883ee746c61d42c2530f962dba2241da6614c334");
s = swap(s, 'title }: { heading?: "h1" | "h2"; title: string }', 'title, rail }: { heading?: "h1" | "h2"; title: string; rail?: boolean }');
s = swap(s, '  const ready = !!data;\n', '  const ready = !!data;\n  const [v, setV] = useState<Record<string, string>>({});\n  // Read after the custom controls have updated their inputs.\n  const read = () => { setTimeout(() => { if (form.current) setV(Object.fromEntries(new FormData(form.current)) as Record<string, string>); }); };\n  useEffect(read, [ready]); // eslint-disable-line react-hooks/exhaustive-deps\n');
s = swap(s, '  function save(', '  const done = [["name", "area", "niche", "phone"].every((k) => v[k]), !!(v.instagram && v.followers), !!(v.languages || v.bio || v.portfolio), !!(v.reel || v.story || v.post)];\n  const count = done.filter(Boolean).length;\n\n  function save(');
s = swap(s, '  return (\n    <form ref={form}', '  const view = (\n    <form onInput={read} ref={form}');
s = swap(s, 'onChange={() => setResult(undefined)}>\n      <Heading', 'onChange={() => { setResult(undefined); read(); }}>\n      <Heading');
s = swap(s, 'options={niches} onChange={() => setResult(undefined)}', 'options={niches} onChange={() => { setResult(undefined); read(); }}');
["Basics and contact", "Instagram and reach", "About and portfolio", "Rates"].forEach((name, i) => { s = swap(s, '<details className="sec span" open>\n        <summary>' + name, '<details data-done={done[' + i + ']} className="sec span" open>\n        <summary>' + name); });

for (const [name, hint] of [["name", "Your name"], ["area", "e.g. RS Puram"], ["instagram", "@yourhandle"], ["followers", "e.g. 12500"], ["avgViews", "e.g. 8000"], ["engagementRate", "e.g. 4.5"], ["bio", "What do you make, and who watches it?"]]) s = swap(s, 'name="' + name + '" ', 'name="' + name + '" placeholder="' + hint + '" ');
s = swap(s, 'name="phone" type="tel"', 'name="phone" placeholder="+91 " type="tel"');
s = swap(s, 'placeholder="https://"', 'placeholder="One link per line"');
s = swap(s, "times 100.</p>", 'times 100.</p>\n      {rail && <p className="p3-note span">These numbers are self-reported and shown as such. Honest numbers get you matched to the right campaigns — agencies check your profile before shortlisting.</p>}');
s = swap(s, "defaultValue={profile?.bio} /></label>", 'defaultValue={profile?.bio} /></label>\n      {rail && <p className="p3-count span">{(v.bio ?? "").length} / 300</p>}');
const a1 = s.indexOf("      {result && <p role={result.ok"), a2 = s.indexOf("    </form>", a1);
const feedback = s.slice(a1, a2);
s = s.slice(0, a1) + "      {!rail && <>\n" + feedback + "      </>}\n" + s.slice(a2);
s = swap(s, '<div className="save-bar span">\n', '<div className="save-bar span">\n      {rail && <div className="p3-status">{result ? <>\n' + feedback + '      </> : "You can come back and edit this anytime."}</div>}\n');
out["profile/form.tsx"] = swap(s, '    </form>\n  );\n}', `    </form>
  );
  if (!rail) return view;
  const filled = ["name", "area", "niche", "phone", "instagram", "followers", "languages", "bio", "portfolio", "reel", "story", "post"].filter((k) => v[k]).length;
  const percent = Math.round(filled / 12 * 100);
  const short = (n?: string) => (Number(n) ? new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(Number(n)) : "—");
  return (<div className="p3-profile">
    <p className="p3-kicker">Almost there</p>
    <div className="p3-meter"><span>{count} of 4 sections complete</span><b>{percent}%</b><progress max={100} value={percent} aria-label="Profile completeness" /></div>
    {view}
    <aside>
      <div className="p3-preview">
        <div className="p3-band" />
        <div className="p3-inner">
          <span className="p3-avatar" aria-hidden>{v.name?.[0]?.toUpperCase() ?? "?"}</span>
          <h2>{v.name || "Your name"}</h2>
          <p className="p3-sub">{v.area || "Area in Coimbatore"} · {v.instagram ? "@" + v.instagram.replace(/^@/, "") : "@yourhandle"}</p>
          <div className="p3-chips"><span>{v.niche || "Main niche"}</span><span>{v.languages || "Tamil / English"}</span></div>
          <div className="p3-stats"><p><b>{short(v.followers)}</b>Followers (self-reported)</p><p><b>{short(v.avgViews)}</b>Avg reel views</p></div>
        </div>
      </div>
      <p className="p3-sub">This is how agencies see you when you apply. Fill the sections and watch it come together.</p>
    </aside>
  </div>);
}`);

out["p3.css"] = `/* Page 3: welcome, onboarding, register, join. Always light. */
.shell:has(.p3){display:block;max-width:none;background:#fff}
.shell:has(.p3)>.app-side,.shell:has(.p3)>.bottom-nav,.shell:has(.p3) .app-top,.shell:has(.p3)>main>footer{display:none}
.shell:has(.p3)>main{display:block;max-width:none;padding:0;margin:0}
.p3{--ch-bg:#fff;--ch-surface:#fff;--ch-surface-2:#F2F4FF;--ch-text:#171321;--ch-text-2:#5A5570;--ch-text-3:#5A5570;--ch-border:#E2E6F5;--ch-border-strong:#8A86A3;color-scheme:light;min-height:100dvh;background:#fff;color:#171321}
.p3-head{display:flex;justify-content:space-between;align-items:center;padding:20px 40px;border-bottom:1px solid #E2E6F5;font-size:13px;color:#5A5570}
.p3-logo{font:800 26px var(--font-head);color:#171321}.p3-logo b{color:var(--cobalt)}
.p3-body{max-width:1100px;margin:0 auto;padding:40px 40px 64px}
.shell .p3 h1{font-size:36px;font-weight:800;line-height:1.15}
.p3 mark{color:inherit;background:linear-gradient(transparent 58%,var(--lime) 58%,var(--lime) 92%,transparent 92%)}
.p3-sub{color:#5A5570;margin:10px 0}
.p3-welcome{text-align:center}
.p3-kicker{display:inline-block;padding:6px 12px;border:1px solid #E2E6F5;border-radius:999px;background:#F2F4FF;font-size:12.5px;font-weight:600;margin-bottom:16px}
.p3-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin:34px 0 24px;text-align:left}
.p3-card{position:relative;display:flex;flex-direction:column;gap:10px;padding:26px 24px;border:2px solid #E2E6F5;border-radius:20px;cursor:pointer}
.p3-card>p{flex:1;color:#5A5570}
.p3-card.on{border-color:var(--cobalt);box-shadow:0 10px 28px rgba(43,75,255,.14)}
.p3-card.on::after{content:"✓";position:absolute;top:16px;right:16px;width:28px;height:28px;border-radius:50%;background:var(--lime);display:grid;place-items:center;font-weight:800}
.p3-icon{display:grid;place-items:center;width:52px;height:52px;border-radius:15px;background:#F2F4FF;color:var(--cobalt);font:800 20px var(--font-head)}
.p3-card:nth-child(2) .p3-icon{background:var(--peach);color:#171321}
.p3 .p3-btn{display:flex;align-items:center;justify-content:center;min-height:52px;padding:0 24px;border:0;border-radius:12px;background:var(--cobalt);color:#fff;font:700 15px var(--font-body);cursor:pointer;text-decoration:none}
.p3 .p3-card:not(.on) .p3-btn{background:#171321}
.p3-box{border:1px solid #E2E6F5;border-radius:20px;padding:26px}
.p3-join{max-width:460px;margin:0 auto;display:grid;gap:14px;text-align:center}
.p3-register{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:26px;align-items:start}
.p3-register ol{display:grid;gap:16px;padding-left:20px;margin-top:16px;list-style:decimal}.p3-register li b{display:block}
.p3-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;background:#F2F4FF;border-radius:14px}
.p3-seg button{min-height:48px;border:0;border-radius:10px;background:none;color:#5A5570;font-weight:700;cursor:pointer}
.p3-seg button[aria-pressed=true]{background:#171321;color:#fff}
.p3 .input,.p3 .fx-trigger{min-height:52px;border-radius:12px}
.p3-profile{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:22px 26px;align-items:start}
.p3-meter{grid-column:1/-1;justify-self:end;width:280px;font-size:13px;font-weight:600}
.p3-meter progress{width:100%;height:10px;accent-color:var(--cobalt)}
.p3-profile>aside{position:sticky;top:18px;display:grid;gap:8px}
.p3 .profile-form{border:0;padding:0;background:none;box-shadow:none;counter-reset:sec}
.p3 .profile-form .sec{counter-increment:sec;border:1px solid #E2E6F5;border-radius:20px;padding:14px 24px}
.p3 .sec>summary{justify-content:flex-start;gap:13px;list-style:none;font-size:19px}
.p3 .sec>summary::before{content:counter(sec);width:34px;height:34px;flex:none;display:grid;place-items:center;border-radius:50%;background:#F2F4FF;color:var(--cobalt);font-size:15px}
.p3 .sec[data-done=true]>summary::before{content:"✓";background:var(--lime);color:#171321}
.p3 .sec>summary::after{content:"To do";margin-left:auto;font-size:12.5px;color:#5A5570}
.p3 .sec[data-done=true]>summary::after{content:"Complete";color:#137547}
.p3 .save-bar{bottom:0;background:#fff;padding:12px 0 calc(12px + env(safe-area-inset-bottom,0px))}
.p3 .save-bar .btn{min-height:52px;justify-self:end}
.p3-icon svg{display:block}.p3-check{background:var(--lime);color:#171321;border-radius:50%}.p3-mail{background:var(--peach);color:#171321}
.p3-welcome{background:radial-gradient(560px 300px at 50% -80px,#F2F4FF,transparent 70%)}
.p3-join{text-align:left;padding:36px 34px;border-radius:24px;box-shadow:0 16px 40px rgba(23,19,33,.08)}
.p3-note{background:#F2F4FF;border-radius:12px;padding:13px 15px;font-size:13.5px;color:#5A5570}
.p3-count{text-align:right;font-size:12px;color:#5A5570}
.p3-label{font-weight:600;font-size:14px}
.p3-steps{background:#F2F4FF}.p3-register .p3-steps ol{list-style:none;padding:0;counter-reset:step}
.p3-steps li{counter-increment:step;position:relative;padding-left:45px;min-height:40px;color:#5A5570;font-size:13.5px}.p3-steps li b{color:#171321;font-size:15px}
.p3-steps li::before{content:counter(step);position:absolute;left:0;top:0;width:32px;height:32px;border-radius:50%;background:#fff;border:2px solid #CBD4F5;display:grid;place-items:center;font-weight:800}
.p3-steps li:not(:last-child)::after{content:"";position:absolute;left:15px;top:34px;bottom:-14px;width:2px;background:#CBD4F5}
.p3-steps li.done::before{content:"✓";background:var(--lime);border-color:var(--lime);color:#171321}
.p3-profile>.p3-kicker{justify-self:start;align-self:end;margin:0}
.p3-profile>.p3-meter{grid-column:2;width:auto;justify-self:stretch;display:grid;grid-template-columns:1fr auto}.p3-meter progress{grid-column:1/-1}
.p3-profile>.profile-form{grid-column:1}
.p3 .profile-form>h1{margin-bottom:8px}
.p3-preview{border:1px solid #E2E6F5;border-radius:20px;overflow:hidden;box-shadow:0 12px 30px rgba(23,19,33,.07)}
.p3-band{height:64px;background:linear-gradient(100deg,#F2F4FF,var(--peach))}
.p3-inner{position:relative;padding:0 22px 22px;margin-top:-28px}
.p3-avatar{display:grid;place-items:center;width:60px;height:60px;border-radius:50%;border:4px solid #fff;background:var(--cobalt);color:#fff;font:800 23px var(--font-head)}
.p3-chips{display:flex;flex-wrap:wrap;gap:7px}.p3-chips span{padding:6px 12px;border-radius:999px;background:#F2F4FF;font-size:12.5px;font-weight:600}.p3-chips span:first-child{background:var(--lime)}
.p3-stats{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px;padding-top:16px;border-top:1px solid #E2E6F5;font-size:12px;color:#5A5570}.p3-stats b{display:block;font:800 18px var(--font-head);color:#171321}
.p3 .save-bar{display:flex;gap:14px;align-items:center;border-top:1px solid #E2E6F5;z-index:5}
.p3-status{flex:1;display:flex;flex-wrap:wrap;gap:10px;align-items:center;color:#5A5570;font-size:14px}.p3-status .btn-outline{background:#171321;color:#fff}
.p3 .save-bar>.btn{min-width:210px}
@media(min-width:768px){.p3 .sec>summary{pointer-events:none}}
@media(max-width:767px){
 .p3-profile>.p3-kicker,.p3-profile>.p3-meter,.p3-profile>.profile-form{grid-column:1}
 .p3 .save-bar{flex-wrap:wrap}.p3-status{flex-basis:100%}.p3 .save-bar>.btn{flex:1;min-width:0}
 .p3-join{padding:28px 22px}
 .p3-head{padding:16px 20px}.p3-body{padding:24px 20px 0}
 .shell .p3 h1{font-size:28px}
 .p3-welcome{text-align:left}
 .p3-cards,.p3-register,.p3-profile{grid-template-columns:minmax(0,1fr)}
 .p3-meter{justify-self:stretch;width:auto}
 .p3-profile>aside{position:static;order:-1}.p3-meter{order:-2}
 .p3 .sec>summary::after{content:"To do ▾"}.p3 .sec[data-done=true]>summary::after{content:"Complete ▾"}
 .p3 .save-bar .btn{justify-self:stretch}
 .p3-card.on .p3-btn,.p3-register .p3-btn,.p3-join .p3-btn{position:sticky;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:5}
}
`;

const patch = (f, pairs) => { let t = read(f); for (const [a, b] of pairs) t = swap(t, a, b); return t; };
const root = {};
const journalFile = "packages/db/migrations/meta/_journal.json";
const journal = JSON.parse(read(journalFile));
if (journal.entries.at(-1).idx !== 40) stop("there is already a newer migration than 0040.");
root["packages/types/src/index.ts"] = patch("packages/types/src/index.ts", [['export const agencyInput = z.strictObject({ name: text(80), ', 'export const agencyInput = z.strictObject({ name: text(80), area: text(80).optional(), phone: text(20).optional(), ']]);
root["apps/api/src/routes.ts"] = patch("apps/api/src/routes.ts", [['const { name, kind } = parse(agencyInput, body);', 'const { name, kind, area, phone } = parse(agencyInput, body);'], ['service.createAgency(db, userId, name, kind)', 'service.createAgency(db, userId, name, kind, { area, phone })']]);
root["packages/db/src/campaigns.ts"] = patch("packages/db/src/campaigns.ts", [['kind: "agency" | "brand" = "agency") {', 'kind: "agency" | "brand" = "agency", contact: { area?: string; phone?: string } = {}) {'], ['await tx.insert(s.agencyMembers).values({ agencyId: agency!.id, userId, role: "owner" });', 'await tx.insert(s.agencyMembers).values({ agencyId: agency!.id, userId, role: "owner" });\n    if (contact.area || contact.phone) await tx.insert(s.agencyContacts).values({ agencyId: agency!.id, area: contact.area ?? "", phone: contact.phone ?? "" });']]);
root["packages/db/src/account.ts"] = patch("packages/db/src/account.ts", [['await tx.update(s.agencies).set({ about: "", website: "", logoAt: null }).where(eq(s.agencies.id, agencyId));', 'await tx.update(s.agencies).set({ about: "", website: "", logoAt: null }).where(eq(s.agencies.id, agencyId));\n    await tx.delete(s.agencyContacts).where(eq(s.agencyContacts.agencyId, agencyId));']]);
root["packages/db/src/schema.ts"] = read("packages/db/src/schema.ts").trimEnd() + '\n\n// Private: used to verify a publisher. The read role has no grant on it.\nexport const agencyContacts = pgTable("agency_contacts", { agencyId: uuid("agency_id").primaryKey().references(() => agencies.id, { onDelete: "cascade" }), area: text().notNull().default(""), phone: text().notNull().default("") });\n';
const sql = 'CREATE TABLE "agency_contacts" (\n\t"agency_id" uuid PRIMARY KEY NOT NULL REFERENCES "agencies"("id") ON DELETE cascade,\n\t"area" text DEFAULT \'\' NOT NULL,\n\t"phone" text DEFAULT \'\' NOT NULL\n);\n--> statement-breakpoint\nALTER TABLE "agency_contacts" ENABLE ROW LEVEL SECURITY;\n';
root["packages/db/migrations/0041_agency_contact.sql"] = sql;
journal.entries.push({ idx: 41, version: "7", when: 1798700000000, tag: "0041_agency_contact", breakpoints: true });
root[journalFile] = JSON.stringify(journal, null, 2);
root["packages/db/supabase/0041.sql"] = "-- Private contact details for publisher verification. Run this before deploying the code.\nbegin;\n" + sql + "insert into drizzle.__drizzle_migrations (hash, created_at) values ('" + crypto.createHash("sha256").update(sql).digest("hex") + "', 1798700000000);\ncommit;\n";
const doc = (f, text) => { if (fs.existsSync(f)) root[f] = read(f).trimEnd() + "\n" + text + "\n"; };
doc("docs/07-data-model-and-api.md", "\n## Agency contact details\n`agency_contacts` (agency_id, area, phone) is private and used for verification. `POST /agencies` accepts optional `area` and `phone`. Removed when the agency is closed.");
doc("docs/10-decisions-and-open-questions.md", "| 30 Dec 2026 | Owner asked for area and phone at business registration. Stored in a private `agency_contacts` table so the read role cannot see them. Alternative: columns on `agencies`, which that role can read. Consequence: run supabase/0041.sql before deploying; no admin screen shows them yet. |");

for (const [f, text] of Object.entries(out)) {
  if (fs.existsSync(A + f) && !fs.existsSync(path.join("backup-page3", f))) { const to = path.join("backup-page3", f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(A + f, to); }
  fs.writeFileSync(A + f, text.replace(/\n/g, "\r\n"));
}
for (const [f, text] of Object.entries(root)) {
  if (fs.existsSync(f)) { const to = path.join("backup-page3", "root", f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(f, to); }
  fs.writeFileSync(f, text);
}
if (fs.existsSync("CHANGELOG.md") && !read("CHANGELOG.md").includes("## Page 3")) fs.writeFileSync("CHANGELOG.md", read("CHANGELOG.md").replace("\n", () => "\n\n## Page 3 - welcome, onboarding, register and join\n- Restyled to the approved preview. Registration also saves a private area and phone (migration 0041). Routing unchanged. Not built, run or tried.\n"));
console.log("Done. Originals are in backup-page3.");
