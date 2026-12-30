// Looks for surviving copies of the home page styles and copies them into ./recovered. Changes nothing else.
// Run from the project root:  node find-lp-css.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const home = os.homedir(), out = path.resolve("recovered");
const roots = [process.cwd(), path.join(home, "Desktop"), path.join(home, "Downloads"),
  path.join(home, "AppData", "Roaming", "Code", "User", "History"),
  path.join(home, "AppData", "Roaming", "Cursor", "User", "History"),
  path.join(home, ".claude")];
const seen = new Set();
let found = 0;
function walk(dir) {
  let list;
  try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const item of list) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) { if (item.name !== "node_modules" && item.name !== ".git" && file !== out) walk(file); continue; }
    if (seen.has(file)) continue;
    seen.add(file);
    try {
      const stat = fs.statSync(file);
      if (stat.size > 20e6) continue;
      // A CSS rule such as ".lp-hero{" (also inside source maps), not just the class name in a .tsx file.
      if (!/\.lp-(hero|nav|roles|map)\b[^"'<>;]{0,80}\{/.test(fs.readFileSync(file, "utf8"))) continue;
      if (file.endsWith("find-lp-css.mjs")) continue;
      fs.mkdirSync(out, { recursive: true });
      fs.copyFileSync(file, path.join(out, `${++found}-${item.name}`));
      console.log(found, stat.mtime.toLocaleString(), file);
    } catch { /* unreadable file */ }
  }
}
roots.forEach(walk);
console.log(found ? `${found} file(s) copied to ${out}` : "No copy found.");
