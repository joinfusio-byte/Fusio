// Run from the project root:  node add-home-styles.mjs
// Creates apps/web/app/lp.css and adds one import line to app/page.tsx. Nothing else changes.
import fs from "node:fs";
const cssFile = "apps/web/app/lp.css", page = "apps/web/app/page.tsx";
if (fs.existsSync(cssFile)) throw new Error(cssFile + " already exists; nothing changed.");
const css = `/* Home page (start.tsx). Rebuilt from its markup; colours come from the theme tokens. */
main.lp{display:block;max-width:none;margin:0;padding:0;color:var(--ch-text);overflow-x:clip}
.lp-nav,.lp-hero,.lp-section{width:100%;max-width:1180px;margin:0 auto;padding-left:32px;padding-right:32px}
.lp-nav{display:flex;align-items:center;gap:20px;padding-top:14px;padding-bottom:14px}
.lp-nav .brand{display:flex;align-items:center;gap:9px;font:800 24px var(--font-head);color:var(--ch-text);text-decoration:none}
.lp-nav nav{display:flex;gap:26px;margin:0 auto}
.lp-nav nav a,.lp-nav a.lp-quiet{display:inline-flex;align-items:center;min-height:44px;color:var(--ch-text);font-weight:600;white-space:nowrap}
.lp-join{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:999px;background:var(--ink);color:#fff;font-weight:700;white-space:nowrap}
.lp a.lp-join{color:#fff}
[data-theme=dark] .lp-join{background:var(--cobalt)}
.lp-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:48px;align-items:start;padding-top:36px;padding-bottom:48px}
.lp-copy{display:grid;gap:18px;min-width:0}
.lp-kicker{justify-self:start;display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border:1px solid var(--ch-border);border-radius:999px;font-size:13.5px;font-weight:700}
.lp-kicker i{width:9px;height:9px;flex:none;border-radius:50%;background:var(--ch-success)}
.lp .lp-hero h1{font-size:clamp(32px,4.6vw,52px);font-weight:800;line-height:1.12;letter-spacing:-.02em}
.lp mark{color:inherit;background:linear-gradient(transparent 66%,var(--lime) 66%,var(--lime) 96%,transparent 96%)}
[data-theme=dark] .lp mark{background:none;color:var(--lime)}
.lp-copy>p:not(.lp-kicker){font-size:17px;color:var(--ch-text-2)}
.lp-roles{display:grid;gap:10px;scroll-margin-top:20px}
.lp-roles>p{font-weight:700}
.lp-roles [role=radiogroup]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.lp-roles [role=radiogroup]>*{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:4px;width:100%;height:auto;min-height:92px;margin:0;padding:14px;text-align:left;border:1.5px solid var(--ch-border-strong);border-radius:14px;background:var(--ch-surface);cursor:pointer}
.lp-roles [role=radiogroup] b{display:block;font-size:16px}
.lp-roles [role=radiogroup] small{display:block;font-size:13px;line-height:1.4;color:var(--ch-text-2)}
.lp-roles [role=radiogroup]>:is([aria-checked=true],[data-state=checked],[data-checked],:has(:checked)){border-color:var(--cobalt);background:var(--ch-surface-2);box-shadow:0 0 0 2px var(--cobalt)}
.lp-roles [role=radiogroup]>:focus-within{outline:3px solid var(--ch-focus);outline-offset:3px}
.lp-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px}
.lp .lp-cta{min-height:52px;padding:0 26px;font-size:16px}
.lp a.lp-quiet{display:inline-flex;align-items:center;min-height:44px;font-weight:600}
.lp-copy ul{list-style:none;margin:0;padding:16px 0 0;display:grid;gap:10px;border-top:1px solid var(--ch-border);color:var(--ch-text-2)}
.lp-copy ul b{color:var(--ch-text)}
.lp-map{display:grid;gap:14px;min-width:0;padding:18px;border-radius:24px;background:var(--ch-surface-2)}
.lp-pins{position:relative;display:flex;flex-wrap:wrap;align-content:center;justify-content:space-around;gap:12px;min-height:190px}
.lp-pins svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:var(--ch-border-strong);stroke-width:1.5}
.lp-pins path{vector-effect:non-scaling-stroke}
.lp-pins a{position:relative;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid var(--ch-border);border-radius:999px;background:var(--ch-surface);color:var(--ch-text);font-weight:600}
.lp-pins a::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--cobalt)}
.lp-pins a:first-of-type{background:var(--lime);border-color:var(--lime);color:var(--ink);align-self:flex-start}
.lp-pins a:first-of-type::before{background:var(--ink)}
.lp-pins a:last-of-type{align-self:flex-end}
.lp-example{display:grid;gap:8px}
.lp-example .badge{justify-self:start;background:var(--lime);color:var(--ink)}
.lp-section{display:grid;gap:20px;padding-bottom:36px}
.lp-section ol{margin:0;padding-left:20px;display:grid;gap:8px;list-style:decimal}
.lp-foot{flex-wrap:wrap;gap:6px 18px;padding-top:16px;border-top:1px solid var(--ch-border)}
.lp-foot a{display:inline-flex;align-items:center;min-height:44px}
.lp-skeleton{min-height:260px;border-radius:18px;background:var(--ch-surface-3)}
.lp-sticky{display:none}
@media(max-width:1000px){
 .lp-nav nav{display:none}
 .lp-nav .brand{margin-right:auto}
 .lp-hero{grid-template-columns:minmax(0,1fr);gap:28px}
}
@media(max-width:600px){
 .lp-nav,.lp-hero,.lp-section{padding-left:16px;padding-right:16px}
 .lp-nav{gap:10px}
 .lp-nav .lp-join{display:none}
 .lp-hero{padding-top:16px}
 .lp-roles [role=radiogroup]{grid-template-columns:minmax(0,1fr)}
 .lp-roles [role=radiogroup]>*{min-height:64px}
 .lp-actions{display:none}
 .lp-sticky{position:sticky;bottom:0;z-index:20;display:grid;justify-items:center;gap:2px;padding:10px 16px calc(8px + env(safe-area-inset-bottom,0px));background:var(--ch-surface);border-top:1px solid var(--ch-border)}
 .lp-sticky .lp-cta{width:100%}
}
`;
const source = fs.readFileSync(page, "utf8");
const marker = 'import "./(app)/kit.css";';
if (!source.includes(marker)) throw new Error("kit.css import not found in page.tsx; nothing changed.");
fs.writeFileSync(cssFile, css);
if (!source.includes('"./lp.css"')) fs.writeFileSync(page, source.replace(marker, marker + '\r\nimport "./lp.css";'));
console.log("Done: added", cssFile, "and its import in", page);
