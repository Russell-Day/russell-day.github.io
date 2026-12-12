#!/usr/bin/env node
// Fit 1% of each plan’s meter in model-adjusted API dollars from the
// local agent logs (agent_stats.sqlite: per-call
// token counts, per-call Codex meter readings, hourly meter snapshots of the other accounts).
//
//   node scripts/usage/fit-logs.mjs [--config <sources.local.json>] [--db <agent_stats.sqlite>]
//
// Writes scripts/usage/fit.local.json: per plan and window, dollars per 1% with its spread and the
// dates and model mix it came from. This file stays local. No account names,
// emails, ids, session ids or paths are written.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { meterCost, modelChecks, callDollars, fitValue, groupWindows, jointFit, logModelToSlug, measureWindow } from "./lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { includedUsage } = JSON.parse(fs.readFileSync(path.join(HERE, "../../src/usage/plans.json"), "utf8"));
const OUT = path.join(HERE, "fit.local.json");
const AA = JSON.parse(fs.readFileSync(path.join(HERE, "aa-snapshot.json"), "utf8"));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const home = (p) => p.replace(/^~(?=\/)/, os.homedir());

// Which meters and calls belong to which plan is machine-specific (account and instance names),
// so it lives in the git-ignored sources.local.json; sources.example.json shows the shape.
function loadConfig() {
  const f = arg("--config", path.join(HERE, "sources.local.json"));
  if (!fs.existsSync(f)) throw new Error(`no ${path.relative(process.cwd(), f)}: copy scripts/usage/sources.example.json and fill it in`);
  return JSON.parse(fs.readFileSync(f, "utf8"));
}

// Claude Code writes its prompt cache with the 1-hour lifetime (its logs say so per call);
// Anthropic lists that at 2x input, above the 5-minute price AA carries.
const WRITE_MULT = { claude: 2 };
const ms = (s) => Date.parse(s);

function priceFor(slug) {
  return AA.prices[slug] ?? null;
}

function claudeCalls(db, profile, slug) {
  const rows = db.prepare(`SELECT u.ts, u.model, u.fresh, u.cache_read, u.cache_write, u.output FROM usage u
    JOIN sessions s ON s.provider = u.provider AND s.session_id = u.session_id
    WHERE u.provider = 'claude' AND s.profile = ? AND u.ts >= '2026-10-01'`).all(profile);
  return rows.map((r) => toEvent(r, WRITE_MULT.claude)).filter((e) => !slug || e.slug === slug);
}

function agyCalls(db, inst) {
  const rows = db.prepare(`SELECT ts, model, fresh, cache_read, cache_write, output FROM usage
    WHERE provider = 'agy' AND src = ? AND model LIKE 'gemini%' AND ts >= '2026-10-01'`).all(`t3:${inst}`);
  return rows.map((r) => toEvent(r));
}

function toEvent(r, writeMult) {
  const slug = logModelToSlug(r.model);
  const price = callDollars({ fresh: r.fresh, cacheRead: r.cache_read, cacheWrite: r.cache_write, output: r.output }, priceFor(slug), { writeMult });
  return { t: ms(r.ts), slug, raw: price, dollars: meterCost(price, slug, includedUsage) };
}

function snapPoints(db, s, since) {
  const rows = db.prepare(`SELECT at, used_percent, resets_at FROM usage_snapshots
    WHERE instance = ? AND label = ? AND (? IS NULL OR plan LIKE ?) AND at >= ?`).all(s.inst, s.label, s.plan ?? null, s.plan ?? null, since);
  return rows.map((r) => ({ t: ms(r.at), pct: r.used_percent, reset: ms(r.resets_at) }));
}

function measureSource(db, src) {
  const since = src.since ?? "2026-10-01";
  const measures = [];
  const diagnostics = [];
  function collect(windows, events) {
    for (const w of windows) if (w.length > 1) measures.push(measureWindow(w, events));
    // Keep different sources separate. Larger intervals accommodate sparse snapshots.
    diagnostics.push(Object.fromEntries((src.codex ? [3, 5, 10] : [10, 20, 40]).map(step =>
      [step, modelChecks(windows, events, { step })])));
  }
  let unpriced = 0;
  if (src.codex) {
    const rows = db.prepare(`SELECT u.ts, u.model, u.fresh, u.cache_read, u.cache_write, u.output,
        r.${src.codex.col}_used AS pct, r.${src.codex.col}_resets AS reset
      FROM usage u JOIN codex_rate r ON r.key = u.key
      WHERE u.provider = 'codex' AND r.plan_type = ? AND u.ts >= ?`).all(src.codex.type, since);
    const events = rows.map((r) => toEvent(r));
    unpriced = events.filter((e) => e.dollars == null).length;
    const points = rows.map((r) => ({ t: ms(r.ts), pct: r.pct, reset: ms(r.reset) }));
    collect(groupWindows(points), events);
  } else if (src.joint) {
    // joint: a meter other models also move; fit the named model's share jointly (lib jointFit).
    const s = src.snap[0];
    const events = claudeCalls(db, src.calls.profile);
    unpriced = events.filter((e) => e.dollars == null).length;
    return { fit: jointFit(groupWindows(snapPoints(db, s, since)), events, src.joint), unpriced };
  } else {
    for (const s of src.snap) {
      const events = src.calls.agy ? agyCalls(db, s.inst) : claudeCalls(db, src.calls.profile, src.calls.slug);
      unpriced += events.filter((e) => e.dollars == null).length;
      collect(groupWindows(snapPoints(db, s, since)), events);
    }
  }
  const fit = fitValue(measures, { minRise: src.minRise ?? 10 });
  if (fit) fit.diagnostics = diagnostics;
  return { fit, unpriced };
}

function main() {
  const cfg = loadConfig();
  const db = new DatabaseSync(home(arg("--db", cfg.db)), { readOnly: true });
  const plans = {};
  for (const src of cfg.sources) {
    const { fit, unpriced } = measureSource(db, src);
    plans[src.plan] ??= {};
    plans[src.plan][src.window] = fit;
    const f = fit ? `$${fit.perPercent}/1% (IQR ${fit.lo}-${fit.hi}), ${fit.windows} windows, ${fit.risePoints} pts, $${fit.dollars}, ${fit.from}..${fit.to}` : "no usable windows";
    console.log(`${src.plan.padEnd(16)} ${src.window.padEnd(8)} ${f}${unpriced ? ` (${unpriced} calls unpriced)` : ""}`);
  }
  const factors = Object.fromEntries(Object.entries(includedUsage).map(([id, rate]) => [id, rate.factor]));
  const out = { factors, fitted: new Date().toISOString().slice(0, 10), method: "dollars per 1% of the meter = rise-weighted median over windows that rose >= 10 points of (sum of each logged call’s API cost divided by its included usage factor / meter rise); lo/hi = rise-weighted quartiles; pooled = all dollars / all rise", plans };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n", { mode: 0o600 });
  console.log(`-> ${path.relative(process.cwd(), OUT)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
