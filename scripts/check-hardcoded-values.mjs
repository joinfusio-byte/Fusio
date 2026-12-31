#!/usr/bin/env node
// Hardcoded design-value check (P2/P3): colours and px lengths that bypass
// the design tokens in packages/ui/src/tokens.css.
//
// Safe by default: report mode prints findings and exits 0, so it can run in
// CI today without breaking it. Pass --strict to exit 1 when anything is
// found (flip CI to --strict once the report is clean). --json for tooling.
//
//   node scripts/check-hardcoded-values.mjs [--strict] [--json] [--verbose] [paths...]
//
// A line containing `hardcoded-ok: <reason>` is exempt (use sparingly, e.g.
// meta theme-color). packages/ui/src/tokens.css is the definition site and is
// never flagged. px values are summarised per file unless --verbose, because
// there are currently many; colour literals are always listed in full.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_TARGETS = ["apps/web", "packages/ui/src"];
const SKIP_DIRS = new Set(["node_modules", ".next", "dist", ".turbo", "test-results", "playwright-report", "public"]);
const EXTENSIONS = new Set([".css", ".ts", ".tsx"]);
// Definition site for tokens; literals belong here and only here.
const EXEMPT_FILES = new Set(["packages/ui/src/tokens.css"]);

const RULES = [
  // (?<![&\w-]) avoids HTML entities (&#8377;) and id selectors (#content).
  { id: "hex-colour", re: /(?<![&\w-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-zA-Z])/g, hint: "use a colour token, e.g. var(--primary)" },
  { id: "functional-colour", re: /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\s*\(/g, hint: "use a colour/shadow token instead of a raw colour function" },
  { id: "px-length", re: /(?<![\w.-])-?\d+(?:\.\d+)?px\b/g, hint: "prefer spacing/radius/size tokens (var(--space-*), var(--r-*))" },
];

export function scanText(text, file = "<inline>") {
  const findings = [];
  text.split("\n").forEach((line, i) => {
    if (line.includes("hardcoded-ok:")) return;
    for (const rule of RULES) {
      for (const m of line.matchAll(rule.re)) {
        // 0px/1px hairlines and borders are conventional, not token bypasses.
        if (rule.id === "px-length" && Math.abs(parseFloat(m[0])) <= 1) continue;
        // color-mix(in srgb, var(--primary) 16%, transparent) derives from a token.
        if (rule.id === "functional-colour" && line.slice(m.index, line.indexOf(")", m.index)).includes("var(--")) continue;
        findings.push({ file, line: i + 1, column: m.index + 1, rule: rule.id, value: m[0], hint: rule.hint });
      }
    }
  });
  return findings;
}

function collect(target, out = []) {
  const abs = path.isAbsolute(target) ? target : path.join(ROOT, target);
  if (!fs.existsSync(abs)) return out;
  if (fs.statSync(abs).isFile()) { out.push(abs); return out; }
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    if (entry.isDirectory() && !SKIP_DIRS.has(entry.name)) collect(path.join(abs, entry.name), out);
    else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name)) && !/\.test\./.test(entry.name)) out.push(path.join(abs, entry.name));
  }
  return out;
}

export function scanTargets(targets = DEFAULT_TARGETS) {
  const findings = [];
  for (const abs of targets.flatMap((t) => collect(t))) {
    const rel = path.relative(ROOT, abs).split(path.sep).join("/");
    if (EXEMPT_FILES.has(rel)) continue;
    findings.push(...scanText(fs.readFileSync(abs, "utf8"), rel));
  }
  return findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.column - b.column);
}

function report(findings, { verbose }) {
  const byRule = {};
  for (const f of findings) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;
  const lines = [`hardcoded-values: ${findings.length} finding(s) ${JSON.stringify(byRule)}`];
  for (const f of findings.filter((x) => x.rule !== "px-length" || verbose))
    lines.push(`  ${f.file}:${f.line}:${f.column}  ${f.rule}  ${f.value}  (${f.hint})`);
  if (!verbose && byRule["px-length"]) {
    const perFile = {};
    for (const f of findings.filter((x) => x.rule === "px-length")) perFile[f.file] = (perFile[f.file] ?? 0) + 1;
    lines.push("  px-length by file (run with --verbose for every line):");
    for (const [file, n] of Object.entries(perFile).sort((a, b) => b[1] - a[1])) lines.push(`    ${n}\t${file}`);
  }
  return lines.join("\n");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const strict = args.includes("--strict");
  const targets = args.filter((a) => !a.startsWith("--"));
  const findings = scanTargets(targets.length ? targets : DEFAULT_TARGETS);
  if (args.includes("--json")) console.log(JSON.stringify({ strict, total: findings.length, findings }, null, 2));
  else console.log(report(findings, { verbose: args.includes("--verbose") }));
  if (findings.length && !strict) console.log("report mode: exiting 0 (pass --strict to fail on findings)");
  process.exit(strict && findings.length ? 1 : 0);
}
