import test from "node:test"; import assert from "node:assert"; import fs from "node:fs";
const css = fs.readFileSync(new URL("./src/tokens.css", import.meta.url), "utf8");
const parse = (s) => Object.fromEntries([...s.matchAll(/--([\w-]+):(#\w{6})/g)].map((m) => [m[1], m[2]]));
const [l, , d] = css.trim().split("\n");
const light = parse(l), dark = { ...light, ...parse(d) };
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const [name, t] of [["light", light], ["dark", dark]])
  test(`${name} contrast`, () => {
    for (const [f, b] of [["text", "background"], ["text-muted", "surface"], ["primary-foreground", "primary"], ["accent-foreground", "accent"], ["on-status", "success"], ["on-status", "warning"], ["on-status", "danger"], ["danger-text", "surface"]])
      assert.ok(ratio(t[f], t[b]) >= 4.5, `${f}/${b} ${ratio(t[f], t[b]).toFixed(2)}`);
  });
