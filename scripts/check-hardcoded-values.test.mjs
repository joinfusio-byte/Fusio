import test from "node:test";
import assert from "node:assert";
import { scanText, scanTargets } from "./check-hardcoded-values.mjs";

test("flags hex and functional colours and px lengths", () => {
  const found = scanText(".a{color:#3D3548;background:rgba(61,53,72,.2);padding:24px}", "x.css");
  assert.deepEqual(found.map((f) => [f.rule, f.value]), [
    ["hex-colour", "#3D3548"],
    ["functional-colour", "rgba("],
    ["px-length", "24px"],
  ]);
});

test("does not flag tokens, hairlines, entities, ids or exempt lines", () => {
  const css = [
    ".a{color:var(--primary);border:1px solid var(--border);margin:0px}",
    "<span>&#8377;</span><a href=\"#content\">Skip</a>",
    "export const viewport = { themeColor: \"#F6F3F8\" }; // hardcoded-ok: meta theme-color cannot use var()",
  ].join("\n");
  assert.deepEqual(scanText(css, "x.tsx"), []);
});

test("repo scan runs and never flags the token definition file", () => {
  const findings = scanTargets();
  assert.ok(findings.length > 0, "expected the known colour/px backlog to be reported");
  assert.ok(findings.every((f) => f.file !== "packages/ui/src/tokens.css"));
  assert.ok(findings.every((f) => f.line >= 1 && f.column >= 1));
});
