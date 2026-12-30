// Run from the project root AFTER restoring your own kit.css:  node recolour-kit.mjs
// Changes colour values only; every style rule you have stays.
import fs from "node:fs";
const file = "apps/web/app/(app)/kit.css";
const css = fs.readFileSync(file, "utf8");
const start = css.indexOf('[data-theme="dark"]{');
const end = css.indexOf("*{box-sizing", start);
if (start < 0 || end < 0) throw new Error("Token blocks not found; nothing changed.");
let light = css.slice(0, start), dark = css.slice(start, end);
const set = (block, values) => Object.entries(values).reduce((out, [name, value]) => out.replace(new RegExp(`(--ch-${name}:)[^;\\r\\n}]+`, "g"), (_, key) => key + value), block);
light = set(light, { "violet-50": "var(--mist)", "violet-100": "#E3E8FF", "violet-200": "#C7D0FF", "violet-300": "var(--cobalt-soft)", "violet-400": "#5C76FF", "violet-500": "#3D5AFF", "violet-600": "var(--cobalt)", "violet-700": "var(--cobalt-dark)", "violet-800": "#182C9E", "coral-50": "#FFF1EA", "coral-100": "var(--peach)", "coral-400": "#FFB99A", "coral-500": "var(--peach)", "coral-600": "#B4471F", "coral-700": "#8F3514", "ink-900": "var(--ink)", "ink-700": "#342F47", "ink-500": "#5B5670", "bg": "var(--white)", "surface-2": "var(--mist)", "surface-3": "#E9ECFB", "text": "var(--ink)", "text-2": "#5B5670", "border": "#E0DEEB", "border-strong": "#B9B4CC", "accent": "var(--cobalt)", "focus": "var(--cobalt)", "grad": "linear-gradient(120deg,var(--cobalt),var(--cobalt-soft))" });
dark = set(dark, { "primary": "#4C66FF", "primary-hover": "#3D5AFF", "primary-active": "#2B4BFF", "accent": "var(--cobalt-soft)", "violet-50": "#1C2250" });
let out = light + dark + css.slice(end);
const swaps = { "#6C3CE9": "#2B4BFF", "#A78BFA": "#8FA6FF", "#8B5CF6": "#5C76FF", "#5B45F0": "#2B4BFF", "#7C4DFF": "#2B4BFF", "#7C3AED": "#2B4BFF", "#C4B0FF": "#B8C6FF", "#A98BFF": "#8FA6FF", "#A855F7": "#5C76FF", "#5B8CFF": "#8FA6FF", "#18122B": "#171321", "#554B78": "#5B5670", "108,60,233": "43,75,255", "24,18,43": "23,19,33", "#FF6B4A": "#FFB99A", "#B04FE0": "#5C76FF", "#9D74F8": "#8FA6FF", "#C73E21": "#B4471F", "#45209C": "#182C9E", "#3B1E7A": "#182C9E", ".btn-coral{background:var(--ch-accent);color:#fff}.btn-coral:hover{background:var(--ch-coral-600)}": ".btn-coral{background:var(--lime);color:var(--ink)}.btn-coral:hover{background:#C8F02A}" };
for (const [from, to] of Object.entries(swaps)) out = out.replaceAll(from, to);
out = out.replace(/(\.cnt\{[^}]*?)background:var\(--ch-accent\);color:#fff/g, "$1background:var(--lime);color:var(--ink)");
fs.writeFileSync(file, out);
console.log("Recoloured", file);
