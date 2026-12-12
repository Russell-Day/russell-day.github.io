import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { checkPublic } from "./check-public.mjs";

test("the release guard checks raw files, page copy and bundled data", (t) => {
  const root = mkdtempSync(path.join(tmpdir(), "usage-release-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(path.join(root, "assets"));
  writeFileSync(path.join(root, "index.html"), "Tasks per week · 5-hour limit");
  assert.doesNotThrow(() => checkPublic(root));
  for (const [name, content] of [
    ["assets/cap.js", "const cap={weekly:42}"],
    ["assets/sources.local.json", "{}"],
    ["fit.json", "{}"],
    ["assets/a.js", "const x={weekly:{periods:4}}"],
    ["assets/b.json", '{"risePoints":22}'],
    ["assets/tooltip.js", "range from measured weeks"],
    ["usage.html", "Based on 2 accounts"],
    ["usage.html", "Omitted because it was not measured"],
    ["index.html", "Measured, 4 periods (Jan–Feb)"],
  ]) {
    const file = path.join(root, name);
    writeFileSync(file, content);
    assert.throws(() => checkPublic(root), /in build/);
    rmSync(file);
  }
});
