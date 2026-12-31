import test from "node:test"; import assert from "node:assert"; import fs from "node:fs";
// Dusty Lilac is light-only. Tokens may reference other tokens with var(--name).
const css = fs.readFileSync(new URL("./src/tokens.css", import.meta.url), "utf8");
const raw = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const resolve = (name, seen = new Set()) => {
  assert.ok(raw[name], `missing token --${name}`);
  const ref = raw[name].match(/^var\(--([\w-]+)\)$/);
  if (!ref) return raw[name];
  assert.ok(!seen.has(name), `token cycle at --${name}`);
  return resolve(ref[1], seen.add(name));
};
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(resolve(a)), lum(resolve(b))].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
test("light contrast", () => {
  for (const [f, b] of [["text", "background"], ["text-muted", "surface"], ["primary-foreground", "primary"], ["accent-foreground", "accent"], ["surface", "success"], ["surface", "warning"], ["surface", "danger"], ["danger", "surface"]])
    assert.ok(ratio(f, b) >= 4.5, `${f}/${b} ${ratio(f, b).toFixed(2)}`);
});
