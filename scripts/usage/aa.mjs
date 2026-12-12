#!/usr/bin/env node
// Fetch Artificial Analysis' free model list and keep what the usage page needs: each
// Anthropic, OpenAI and Google model's Intelligence Index, cost per task and list prices.
// Key: $AA_API_KEY, or the file sources.local.json's aaKeyFile names (never committed, never printed).
// Writes scripts/usage/aa-snapshot.json (committed, so the page builds without the key).
// Free tier: 100 requests/day; a run makes about 5.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { baseName, effortOf } from "./lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "aa-snapshot.json");
const API = "https://artificialanalysis.ai/api/v2/language/models/free";
const CREATORS = new Set(["Anthropic", "OpenAI", "Google"]);

function apiKey() {
  if (process.env.AA_API_KEY) return process.env.AA_API_KEY.trim();
  const cfg = path.join(HERE, "sources.local.json");
  const f = fs.existsSync(cfg) ? JSON.parse(fs.readFileSync(cfg, "utf8")).aaKeyFile?.replace(/^~(?=\/)/, os.homedir()) : null;
  if (f && fs.existsSync(f)) return fs.readFileSync(f, "utf8").trim();
  throw new Error("no Artificial Analysis key: set AA_API_KEY or aaKeyFile in scripts/usage/sources.local.json");
}

// One AA row -> the trimmed record, or null when it has no score or no cost per task.
export function trimRow(r) {
  const score = r?.evaluations?.artificial_analysis_intelligence_index;
  const cost = r?.artificial_analysis_intelligence_index_cost?.cost_per_task?.total_cost;
  if (!CREATORS.has(r?.model_creator?.name) || score == null || cost == null) return null;
  const p = r.pricing ?? {};
  return {
    slug: r.slug,
    name: r.name,
    model: baseName(r.name),
    effort: effortOf(r.name),
    creator: r.model_creator.name,
    released: r.release_date,
    score: Math.round(score * 10) / 10,
    costPerTask: cost,
    price: { input: p.price_1m_input_tokens, output: p.price_1m_output_tokens, cacheHit: p.price_1m_cache_hit_tokens, cacheWrite: p.price_1m_cache_write_tokens },
  };
}

async function main() {
  const key = apiKey();
  const rows = [];
  let version = null;
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`${API}?page=${page}`, { headers: { "x-api-key": key } });
    if (!res.ok) throw new Error(`AA page ${page}: HTTP ${res.status}`);
    const body = await res.json();
    version ??= body.intelligence_index_version;
    rows.push(...(body.data ?? []));
    if (!body.pagination?.has_more) break;
  }
  const models = rows.map(trimRow).filter(Boolean).sort((a, b) => a.slug.localeCompare(b.slug));
  // Prices for every model of the three creators, scored or not: the log fit prices calls with them.
  const prices = {};
  for (const r of rows) {
    if (!CREATORS.has(r?.model_creator?.name) || r.pricing?.price_1m_input_tokens == null) continue;
    const p = r.pricing;
    prices[r.slug] = { input: p.price_1m_input_tokens, output: p.price_1m_output_tokens, cacheHit: p.price_1m_cache_hit_tokens, cacheWrite: p.price_1m_cache_write_tokens };
  }
  const out = { fetched: new Date().toISOString().slice(0, 10), source: "https://artificialanalysis.ai/", intelligenceIndexVersion: version, models, prices };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
  console.log(`aa: ${rows.length} rows, ${models.length} scored Anthropic/OpenAI/Google entries -> ${path.relative(process.cwd(), OUT)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message); process.exit(1); });
