// Run from the project root:  node install-page3.mjs
// Edits your current files. If any has changed since fusio-now.zip, nothing is written.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const A = "apps/web/app/(app)/", out = {};
const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const stop = (m) => { console.error("Stopped, nothing changed: " + m); process.exit(1); };
const same = (f, hash) => { const s = read(A + f); if (crypto.createHash("sha256").update(s).digest("hex") !== hash) stop(f + " is different from the copy I edited."); return s; };
const swap = (s, a, b) => { if (!s.includes(a)) stop("expected text not found: " + a.slice(0, 60)); return s.replace(a, () => b); };
if (fs.existsSync(A + "p3.tsx")) stop("already installed.");

out["p3.tsx"] = `import type { ReactNode } from "react";
import "./p3.css";

export function P3({ note, children }: { note: string; children: ReactNode }) {
  return (<div className="p3">
    <div className="p3-head"><span className="p3-logo">fus<b>io</b></span><span>{note}</span></div>
    <div className="p3-body">{children}</div>
  </div>);
}
`;

let s = same("welcome/page.tsx", "7f65649cef6282c0721005bcb4a8869215c0e080d109ce2b62ae064f3c8f480d");
s = swap(s, 'import { useEffect } from "react";', 'import { useEffect, useState } from "react";\nimport { P3 } from "../p3";');
s = swap(s, 'const load = ()', 'const cards = [\n  ["creator", "Creator", "Set up your profile and apply to campaigns.", "/onboarding", "creator"],\n  ["brand", "Brand / local business", "Register your business and publish campaigns once it is verified.", "/agency/new?as=brand", "brand"],\n  ["agency", "Agency", "Register your agency and publish campaigns once it is verified.", "/agency/new", "agency"],\n] as const;\n\nconst load = ()');
s = swap(s, '  const { data, error, reload }', '  const [pick, setPick] = useState("creator");\n  const { data, error, reload }');
out["welcome/page.tsx"] = s.slice(0, s.indexOf("  return (<>")) + `  return (<P3 note="Quick connections. Real collaborations.">
    <div className="p3-welcome">
      <p className="p3-kicker">Paid &amp; barter · Coimbatore first</p>
      <h1>How will you use <mark>Fusio?</mark></h1>
      <p className="p3-sub">Pick the one that fits you today. You can always add the other side later.</p>
      <div className="p3-cards">{cards.map(([id, name, text, href, word]) => (
        <section key={id} className={pick === id ? "p3-card on" : "p3-card"} onClick={() => setPick(id)} onFocus={() => setPick(id)}>
          <span className="p3-icon" aria-hidden>{name[0]}</span>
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
s = swap(s, 'import { api } from "../../../lib/api";', 'import { api } from "../../../lib/api";\nimport { P3 } from "../p3";');
out["join/page.tsx"] = s.slice(0, s.indexOf("  return (\n")) + `  return (<P3 note="Team invite">
    <div className="p3-box p3-join">
      {state.done ? <><h1>You have joined.</h1><p className="p3-sub" role="status">You are now part of the agency team.</p><Link className="p3-btn" href="/agency/team">See the team</Link></> : <>
        <h1>Join an agency</h1>
        <p className="p3-sub">Sign in first. If you had to sign in, open the invite link again.</p>
        {state.failed && <p role="alert" className="msg err">{state.failed}</p>}
        <button type="button" className="p3-btn" disabled={state.busy} aria-busy={state.busy} onClick={join}>{state.busy ? "Accepting" : "Accept invite"}</button>
      </>}
    </div>
  </P3>);
}
`;

out["onboarding/page.tsx"] = swap(swap(same("onboarding/page.tsx", "443a6c56b1b65830331bfa98fbe3052cb89de44bd951fd3b0d0a01dc091433ff"), 'import { ProfileForm }', 'import { P3 } from "../p3";\nimport { ProfileForm }'), '<ProfileForm title="Set up your creator profile" />', '<P3 note="Creator onboarding"><ProfileForm rail title="Set up your creator profile" /></P3>');

s = read(A + "agency/new/page.tsx");
const from = s.indexOf("  if (!agency) return ("), to = s.indexOf("  const canCreate");
if (from < 0 || to < from) stop("register form not found.");
let reg = s.slice(from, to);
reg = swap(reg, '<form className="card col"', '<P3 note="For brands & agencies"><div className="p3-register"><form className="p3-box col"');
reg = swap(reg, '<Select label="Business type" value={kind} onChange={setKind} options={[["agency", "Agency"], ["brand", "Brand / local business"]]} />', '<div className="p3-seg" role="group" aria-label="Business type">{([["agency", "Agency"], ["brand", "Brand / local business"]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>{label}</button>)}</div>');
reg = swap(reg, 'className="btn btn-primary"', 'className="p3-btn"');
reg = swap(reg, '</form>', '</form>\n    <aside className="p3-box"><h2>What happens next</h2><ol><li><b>Register</b>Tell us who you are.</li><li><b>Save drafts</b>Draft campaigns straight away.</li><li><b>Verification</b>We check your business before anything goes live.</li><li><b>Publish</b>Verified publishers can publish and choose creators.</li></ol></aside>\n    </div></P3>');
out["agency/new/page.tsx"] = swap(s.slice(0, from) + reg + s.slice(to), '"use client";\n', '"use client";\nimport { P3 } from "../../p3";\n');

s = same("profile/form.tsx", "55d685d0fd1fb4212a7f1457883ee746c61d42c2530f962dba2241da6614c334");
s = swap(s, 'title }: { heading?: "h1" | "h2"; title: string }', 'title, rail }: { heading?: "h1" | "h2"; title: string; rail?: boolean }');
s = swap(s, '  const ready = !!data;\n', '  const ready = !!data;\n  const [v, setV] = useState<Record<string, string>>({});\n  // Read after the custom controls have updated their inputs.\n  const read = () => { setTimeout(() => { if (form.current) setV(Object.fromEntries(new FormData(form.current)) as Record<string, string>); }); };\n  useEffect(read, [ready]); // eslint-disable-line react-hooks/exhaustive-deps\n');
s = swap(s, '  function save(', '  const done = [["name", "area", "niche", "phone"].every((k) => v[k]), !!(v.instagram && v.followers), !!(v.languages || v.bio || v.portfolio), !!(v.reel || v.story || v.post)];\n  const count = done.filter(Boolean).length;\n\n  function save(');
s = swap(s, '  return (\n    <form ref={form}', '  const view = (\n    <form onInput={read} ref={form}');
s = swap(s, 'onChange={() => setResult(undefined)}>\n      <Heading', 'onChange={() => { setResult(undefined); read(); }}>\n      <Heading');
s = swap(s, 'options={niches} onChange={() => setResult(undefined)}', 'options={niches} onChange={() => { setResult(undefined); read(); }}');
["Basics and contact", "Instagram and reach", "About and portfolio", "Rates"].forEach((name, i) => { s = swap(s, '<details className="sec span" open>\n        <summary>' + name, '<details data-done={done[' + i + ']} className="sec span" open>\n        <summary>' + name); });
out["profile/form.tsx"] = swap(s, '    </form>\n  );\n}', `    </form>
  );
  if (!rail) return view;
  return (<div className="p3-profile">
    <div className="p3-meter"><span>{count} of 4 sections complete · {count * 25}%</span><progress max={4} value={count} aria-label="Profile completeness" /></div>
    {view}
    <aside className="p3-box">
      <span className="p3-icon" aria-hidden>{v.name?.[0]?.toUpperCase() ?? "?"}</span>
      <h2>{v.name || "Your name"}</h2>
      <p>{v.area || "Area in Coimbatore"} · {v.instagram ? "@" + v.instagram.replace(/^@/, "") : "@yourhandle"}</p>
      <p><mark>{v.niche || "Main niche"}</mark> {v.languages}</p>
      <p><b>{v.followers || "—"}</b> followers (self-reported)</p>
      <p><b>{v.avgViews || "—"}</b> average reel views</p>
      <p className="p3-sub">This is how agencies see you when you apply.</p>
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
.p3 .sec[data-done=true]>summary::before{background:var(--lime);color:#171321}
.p3 .sec>summary::after{content:"To do";margin-left:auto;font-size:12.5px;color:#5A5570}
.p3 .sec[data-done=true]>summary::after{content:"Done";color:#137547}
.p3 .save-bar{bottom:0;background:#fff;padding:12px 0 calc(12px + env(safe-area-inset-bottom,0px))}
.p3 .save-bar .btn{min-height:52px;justify-self:end}
@media(max-width:767px){
 .p3-head{padding:16px 20px}.p3-body{padding:24px 20px 0}
 .shell .p3 h1{font-size:28px}
 .p3-welcome{text-align:left}
 .p3-cards,.p3-register,.p3-profile{grid-template-columns:minmax(0,1fr)}
 .p3-meter{justify-self:stretch;width:auto}
 .p3-profile>aside{position:static;order:-1}.p3-meter{order:-2}
 .p3 .sec>summary::after{content:"To do ▾"}.p3 .sec[data-done=true]>summary::after{content:"Done ▾"}
 .p3 .save-bar .btn{justify-self:stretch}
 .p3-card.on .p3-btn,.p3-register .p3-btn,.p3-join .p3-btn{position:sticky;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:5}
}
`;

for (const [f, text] of Object.entries(out)) {
  if (fs.existsSync(A + f)) { const to = path.join("backup-page3", f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(A + f, to); }
  fs.writeFileSync(A + f, text.replace(/\n/g, "\r\n"));
}
if (fs.existsSync("CHANGELOG.md")) fs.writeFileSync("CHANGELOG.md", read("CHANGELOG.md").replace("\n", () => "\n\n## Page 3 - welcome, onboarding, register and join\n- Restyled to the approved preview. API calls and routing unchanged. Not built, run or tried.\n"));
console.log("Done. Originals are in backup-page3.");
