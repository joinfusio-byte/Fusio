import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Static accessibility guards that need no browser: they fail if the shared
// focus/reduced-motion/skip-link foundations or basic markup rules regress.
// Rendered behaviour (axe, keyboard) is covered by e2e/a11y.spec.mjs.
const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => fs.readFileSync(path.join(here, rel), "utf8");

function walk(dir, exts, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && !["node_modules", ".next", "dist"].includes(e.name)) walk(p, exts, out);
    else if (e.isFile() && exts.includes(path.extname(e.name))) out.push(p);
  }
  return out;
}

test("shared CSS keeps a visible :focus-visible ring and reduced-motion handling", () => {
  const css = ["src/base.css", "src/components.css", "src/controls.css", "src/feedback.css"].map(read).join("\n");
  assert.match(css, /:focus-visible\s*\{[^}]*outline:\s*[23]px solid var\(--focus\)/, "global focus ring missing");
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, "reduced-motion block missing");
  // A :focus rule may drop the outline only if it substitutes another indicator.
  for (const m of css.matchAll(/([^{}]*:focus(?!-visible)[^{}]*)\{([^}]*)\}/g))
    if (/outline:\s*(0|none)\b/.test(m[2]))
      assert.ok(/box-shadow:|border-color:/.test(m[2]), `${m[1].trim()} removes outline with no substitute indicator`);
});

test("shell keeps the skip link to #content", () => {
  const shell = read("../../apps/web/features/shell/shell.tsx");
  assert.match(shell, /href="#content"[^>]*>\s*Skip to content/, "skip link missing from shell");
});

test("no positive tabindex in web or ui source (keyboard order stays DOM order)", () => {
  const files = [...walk(path.join(here, "../../apps/web"), [".tsx"]), ...walk(path.join(here, "src"), [".tsx"])];
  const offenders = files.filter((f) => /tabIndex=\{[1-9]|tabindex="[1-9]/.test(fs.readFileSync(f, "utf8")));
  assert.deepEqual(offenders.map((f) => path.relative(here, f)), []);
});

test("every <img> in web/ui source carries an alt attribute", () => {
  const files = [...walk(path.join(here, "../../apps/web"), [".tsx"]), ...walk(path.join(here, "src"), [".tsx"])];
  const offenders = [];
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<img\b[^>]*>/g)) if (!/\balt=/.test(m[0])) offenders.push(`${path.relative(here, f)}: ${m[0].slice(0, 80)}`);
  }
  assert.deepEqual(offenders, []);
});
