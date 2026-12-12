#!/usr/bin/env node
// Build the usage page's data: scripts/usage/aa-snapshot.json (aa.mjs) + scripts/usage/fit.local.json
// (fit-logs.mjs) + src/usage/plans.json -> src/usage/data.json. No network, no logs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildData } from "./lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const OUT = path.join(ROOT, "src/usage/data.json");

const data = buildData(read(path.join(HERE, "aa-snapshot.json")), read(path.join(HERE, "fit.local.json")), read(path.join(ROOT, "src/usage/plans.json")));
fs.writeFileSync(OUT, JSON.stringify(data, null, 1) + "\n");
console.log(`-> ${path.relative(process.cwd(), OUT)}`);
