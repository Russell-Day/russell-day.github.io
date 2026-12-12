import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  baseName, buildData, callDollars, effortOf, effortsFor, fitValue, groupWindows, jointFit, logModelToSlug,
  measureWindow, meterCost, modelChecks, modelValue, resolveWindow, tasksPer, wQuantile,
} from "./lib.mjs";
import { trimRow } from "./aa.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const H = 3_600_000;

test("effortOf reads the thinking level from AA's name", () => {
  assert.equal(effortOf("Claude Opus 5.5 (Max, Default Fallback)"), "max");
  assert.equal(effortOf("GPT-6.1 Terra (Non-reasoning)"), "none");
  assert.equal(effortOf("Gemini 4 Neon (Xhigh)"), "xhigh");
  assert.equal(effortOf("GPT-6.3 Astra (Persistent)"), "persistent");
  assert.equal(effortOf("Claude 4.5 Haiku (Reasoning)"), null);
  assert.equal(effortOf("Gemma 4 26B"), null);
  assert.equal(effortOf(undefined), null);
});

test("baseName and logModelToSlug", () => {
  assert.equal(baseName("Claude Opus 5.5 (Max, Default Fallback)"), "Claude Opus 5.5");
  assert.equal(logModelToSlug("gpt-6.2-sol"), "gpt-6-2-sol");
  assert.equal(logModelToSlug("gemini-4-neon-high"), "gemini-4-neon");
  assert.equal(logModelToSlug("claude-opus-5-5"), "claude-opus-5-5");
});

test("callDollars prices every token kind; writeMult overrides AA's cache-write price", () => {
  const price = { input: 4, output: 20, cacheHit: 0.2 };
  const ev = { fresh: 1e6, cacheRead: 1e6, cacheWrite: 1e6, output: 1e6 };
  assert.equal(callDollars(ev, price), 4 + 0.2 + 5 + 20); // no AA write price: 1.25x input
  assert.equal(callDollars(ev, { ...price, cacheWrite: 6 }), 4 + 0.2 + 6 + 20);
  // Claude Code's 1-hour cache: 2x input even though AA lists the 5-minute price.
  assert.equal(callDollars(ev, { ...price, cacheWrite: 5 }, { writeMult: 2 }), 4 + 0.2 + 8 + 20);
  assert.equal(callDollars({ fresh: 1 }, null), null);
  assert.equal(callDollars({ fresh: 1 }, { input: 1 }), null);
});

test("groupWindows groups by reset hour and drops bad points", () => {
  const ws = groupWindows([
    { t: 3, pct: 10, reset: 100 * H + 5 },
    { t: 1, pct: 5, reset: 100 * H },
    { t: 2, pct: 1, reset: 200 * H },
    { t: NaN, pct: 1, reset: 200 * H },
  ]);
  assert.equal(ws.length, 2);
  assert.deepEqual(ws[0].map((p) => p.t), [1, 3]);
});

test("measureWindow restarts after an early reset and sums dollars inside", () => {
  const win = [{ t: 0, pct: 40 }, { t: 10, pct: 2 }, { t: 20, pct: 12 }];
  const m = measureWindow(win, [
    { t: 5, dollars: 100, slug: "a" }, // before the restart: out
    { t: 15, dollars: 3, slug: "a" },
    { t: 20, dollars: 2, slug: "b" },
    { t: 21, dollars: 50, slug: "a" }, // after the last reading: out
    { t: 16, dollars: null, slug: "c" },
  ]);
  assert.equal(m.rise, 10);
  assert.equal(m.dollars, 5);
  assert.deepEqual(m.bySlug, { a: 3, b: 2 });
});

test("jointFit splits a shared meter between the named model and the others", () => {
  // true rates: 1 point per $5 of "f", 1 point per $25 of anything else; one window, a reset, a drop.
  const rows = [[10, 0], [0, 50], [20, 25], [5, 100], [15, 0], [0, 75], [30, 50]];
  const win = [{ t: 0, pct: 0 }], events = [];
  rows.forEach(([f, o], k) => {
    const t = (k + 1) * 10;
    if (f) events.push({ t: t - 5, dollars: f, slug: "f" });
    if (o) events.push({ t: t - 4, dollars: o, slug: "o" });
    win.push({ t, pct: win[win.length - 1].pct + f / 5 + o / 25 });
  });
  events.push({ t: 3, dollars: null, slug: "f" }); // unpriced: ignored
  const second = [{ t: 100, pct: 50 }, { t: 110, pct: 40 }, { t: 120, pct: 44 }]; // a drop: that step skipped
  events.push({ t: 115, dollars: 20, slug: "f" });
  const fit = jointFit([win, second], events, "f", { boot: 50 });
  assert.equal(fit.perPercent, 5);
  assert.equal(fit.otherPerPercent, 25);
  assert.equal(fit.windows, 2);
  assert.equal(fit.steps, 8);
  assert.equal(fit.slugSteps, 6);
  assert.ok(fit.lo <= fit.perPercent && fit.perPercent <= fit.hi);
  assert.equal(jointFit([win], events, "missing"), null);
});

test("fitValue: rise-weighted median inside its quartiles, pooled kept, mix", () => {
  const f = fitValue([
    { from: 0, to: 1, rise: 20, dollars: 40, bySlug: { a: 40 } },
    { from: 2, to: 3, rise: 10, dollars: 30, bySlug: { b: 30 } },
    { from: 4, to: 5, rise: 5, dollars: 999, bySlug: { a: 999 } }, // under minRise
  ]);
  assert.equal(f.perPercent, 2);
  assert.equal(f.pooled, 2.3333);
  assert.equal(f.windows, 2);
  assert.equal(f.lo, 2);
  assert.equal(f.hi, 3);
  assert.deepEqual(f.mix, { a: 0.571, b: 0.429 });
  assert.equal(fitValue([]), null);
  assert.equal(wQuantile([], 0.5), null);
});

test("fitValue on a skewed fit: the value never leaves [lo, hi]", () => {
  // Many cheap windows and one big expensive one: the pooled mean sits above the 75th percentile.
  const ms = [1, 1, 1, 1, 1, 1].map((d, i) => ({ from: i, to: i + 1, rise: 10, dollars: 10 * d, bySlug: {} }));
  ms.push({ from: 9, to: 10, rise: 10, dollars: 10 * 100, bySlug: {} });
  const f = fitValue(ms);
  assert.ok(f.pooled > f.hi, "the probe really is skewed");
  assert.ok(f.lo <= f.perPercent && f.perPercent <= f.hi);
});

test("tasksPer guards bad inputs", () => {
  assert.equal(tasksPer(100, 0.5, 2), 25);
  assert.equal(tasksPer(0, 1, 2), null);
  assert.equal(tasksPer(100, 1, 0), null);
});

const FIT = {
  fitted: "2026-12-12",
  plans: {
    pro: { weekly: { perPercent: 2, lo: 1, hi: 3, windows: 4, from: "2026-11-01", to: "2026-12-01" }, session: { perPercent: 0.5, lo: 0.4, hi: 0.6, windows: 9, from: "2026-11-01", to: "2026-12-01" } },
    top: { weekly: { perPercent: 10, lo: 9, hi: 11, windows: 3, from: "2026-11-01", to: "2026-12-01" }, fable: { perPercent: 1, lo: 0.5, hi: 2, windows: 3, from: "2026-11-01", to: "2026-12-01" } },
  },
};

test("resolveWindow: measured, extrapolated, shaped, errors", () => {
  const m = resolveWindow({ measured: "pro.weekly" }, FIT);
  assert.deepEqual([m.value, m.lo, m.hi, m.kind], [200, 100, 300, "measured"]);
  const x = resolveWindow({ from: "pro.weekly", ratio: 5, source: "s" }, FIT);
  assert.deepEqual([x.value, x.kind, x.ratio, x.source], [1000, "extrapolated", 5, "s"]);
  const s = resolveWindow({ from: "top.weekly", ratio: 0.2, shape: ["pro.session", "pro.weekly"] }, FIT);
  assert.equal(s.value, 1000 * 0.2 * 0.25);
  assert.throws(() => resolveWindow({ measured: "nope.weekly" }, FIT), /no fit/);
  assert.throws(() => resolveWindow({ measured: "pro.weekly", ratio: 2 }, FIT), /takes no ratio/);
  assert.throws(() => resolveWindow({ from: "pro.weekly", ratio: 1, shape: ["pro.x", "pro.weekly"] }, FIT), /no fit/);
});

test("modelValue: not on plan, share cap, own-meter cap, session", () => {
  const plan = {
    models: ["opus", "fable"],
    windows: { weekly: { measured: "top.weekly" }, session: { from: "pro.session", ratio: 2 } },
    caps: { fable: { share: 0.5, weekly: { measured: "top.fable" } } },
  };
  assert.equal(modelValue(plan, "weekly", "luna", FIT), null);
  assert.equal(modelValue({ ...plan, windows: { weekly: plan.windows.weekly } }, "session", "opus", FIT), null);
  assert.deepEqual(modelValue(plan, "weekly", "opus", FIT), { value: 1000, lo: 900, hi: 1100, capped: false });
  // Fable: min(0.5 x 1000, 100) = its own meter.
  assert.deepEqual(modelValue(plan, "weekly", "fable", FIT), { value: 100, lo: 50, hi: 200, capped: true });
  // Share only: half the weekly limit.
  const shareOnly = { ...plan, caps: { fable: { share: 0.5 } } };
  assert.equal(modelValue(shareOnly, "weekly", "fable", FIT).value, 500);
  // Session: the share is a weekly rule; the model's own weekly meter still bounds it.
  assert.equal(modelValue(shareOnly, "session", "fable", FIT).value, 100);
  assert.equal(modelValue(plan, "session", "fable", FIT).value, 100);
});

const AA = {
  fetched: "2026-12-12", source: "https://artificialanalysis.ai/", intelligenceIndexVersion: 5,
  models: [
    { model: "Opus", effort: "max", score: 60, costPerTask: 10 },
    { model: "Opus", effort: "low", score: 35, costPerTask: 1 },
    { model: "Opus", effort: null, score: 1, costPerTask: 1 },
    { model: "Fable", effort: "high", score: 62, costPerTask: 5 },
  ],
};
const PLANS = {
  checked: "2026-12-12", tiers: [20, 200], companies: [{ id: "a", name: "A" }],
  models: [{ id: "opus", company: "a", name: "Opus", aa: "Opus" }, { id: "fable", company: "a", name: "Fable", aa: "Fable" }],
  sources: { s: { url: "https://example.com", title: "S", checked: "2026-12-11" } },
  plans: [
    { id: "pro", company: "a", name: "Pro", price: 20, tier: 20, windows: { weekly: { measured: "pro.weekly" } }, models: ["opus"], notOnPlan: { fable: "no" } },
    { id: "top", company: "a", name: "Top", price: 200, tier: 200, windows: { weekly: { from: "pro.weekly", ratio: 5, source: "s" } }, models: ["opus", "fable"], caps: { fable: { share: 0.5, weekly: { measured: "top.fable" }, source: "s" } } },
  ],
  crossChecks: [{ measured: "top.weekly", of: "pro.weekly", name: "Top", note: "n" }],
};

test("effortsFor sorts levels and skips rows without one", () => {
  assert.deepEqual(effortsFor(AA.models, "Opus").map((e) => e.effort), ["low", "max"]);
});

test("buildData: points per plan, window and level", () => {
  const d = buildData(AA, FIT, PLANS, { built: "2026-12-12" });
  const pro = d.plans[0];
  assert.deepEqual(pro.windows.weekly.points.opus, [
    { effort: "low", score: 35, tasks: 200, lo: 100, hi: 300 },
    { effort: "max", score: 60, tasks: 20, lo: 10, hi: 30 },
  ]);
  assert.equal(pro.windows.weekly.kind, "measured");
  assert.deepEqual(Object.keys(pro.windows.weekly).sort(), ["kind", "points"]);
  assert.equal(pro.windows.weekly.points.fable, undefined);
  const top = d.plans[1];
  assert.equal(top.windows.weekly.basedOn, "Pro");
  assert.equal(top.windows.weekly.value, undefined);
  assert.deepEqual(top.windows.weekly.points.fable, [{ effort: "high", score: 62, tasks: 20, lo: 10, hi: 40 }]);
  assert.deepEqual(top.caps.fable, { share: 0.5, hasWeeklyCap: true, source: "s" });
  assert.equal(d.crossChecks, undefined);
  assert.throws(() => buildData({ ...AA, models: [] }, FIT, PLANS), /no Artificial Analysis rows/);
});

test("trimRow keeps scored rows of the three creators", () => {
  const row = { slug: "x", name: "GPT-6 Luna (Low)", release_date: "2026-01-01", model_creator: { name: "OpenAI" },
    evaluations: { artificial_analysis_intelligence_index: 10.04 }, artificial_analysis_intelligence_index_cost: { cost_per_task: { total_cost: 0.1 } },
    pricing: { price_1m_input_tokens: 1, price_1m_output_tokens: 2 } };
  assert.equal(trimRow(row).effort, "low");
  assert.equal(trimRow(row).score, 10);
  assert.equal(trimRow({ ...row, model_creator: { name: "Meta" } }), null);
  assert.equal(trimRow({ ...row, evaluations: {} }), null);
});

// The committed files go to a public repo: nothing that names an account, a machine or a key.
// The names to look for come from the git-ignored sources.local.json, so this file names none.
test("files meant for commit carry no emails, paths, account names or keys", () => {
  const dirs = ["scripts/usage", "src/usage", "usage"];
  // usage/ arrives with the page; the guard covers whichever of these exist.
  const files = dirs.filter((d) => fs.existsSync(path.join(ROOT, d)))
    .flatMap((d) => fs.readdirSync(path.join(ROOT, d)).map((f) => path.join(ROOT, d, f)))
    .filter((f) => fs.statSync(f).isFile() && !f.endsWith(".local.json"));
  assert.ok(files.length >= 8);
  const local = path.join(HERE, "sources.local.json");
  const banned = new Set();
  if (fs.existsSync(local)) {
    const cfg = JSON.parse(fs.readFileSync(local, "utf8"));
    for (const v of [cfg.db, cfg.aaKeyFile]) if (v) banned.add(v.replace(/^~\//, ""));
    for (const s of cfg.sources) {
      for (const x of s.snap ?? []) banned.add(x.inst);
      if (s.calls?.profile && s.calls.profile !== "claude") banned.add(s.calls.profile);
    }
  }
  for (const f of files) {
    const s = fs.readFileSync(f, "utf8");
    assert.doesNotMatch(s, /[\w.+-]+@[\w-]+\.[a-z]{2,}\b/i, `${f}: email`);
    assert.doesNotMatch(s, /\/home\/|\/mnt\/|C:\\\\Users/, `${f}: path`);
    assert.doesNotMatch(s, /sk-[A-Za-z0-9]{10,}/, `${f}: key`);
    // Instance names that are also ordinary product words only count quoted (or when long).
    for (const b of banned) assert.ok(!s.includes(`"${b}"`) && !s.includes(`'${b}'`) && !(b.length > 12 && s.includes(b)), `${f}: names ${b}`);
  }
});

test("public data omits private measurements and contains valid estimates", () => {
  const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
  const d = read("src/usage/data.json");
  assert.equal(fs.existsSync(path.join(HERE, "fit.json")), false);
  assert.doesNotMatch(JSON.stringify(d), /"(periods|from|to|measuredLow|crossChecks|mix|dollars|pooled|risePoints|perPercent|fitted|profile|inst|account|session_id)":/);
  assert.doesNotMatch(JSON.stringify(d), /my (logs|calls|account)|trial for|one short period/i);
  if (fs.existsSync(path.join(HERE, "fit.local.json"))) {
    const rebuilt = buildData(read("scripts/usage/aa-snapshot.json"), read("scripts/usage/fit.local.json"), read("src/usage/plans.json"), { built: d.built });
    assert.deepEqual(d, JSON.parse(JSON.stringify(rebuilt)), "src/usage/data.json is stale: run npm run usage:data");
  }
  const plans = read("src/usage/plans.json");
  for (const p of d.plans) {
    for (const cap of Object.values(p.caps)) {
      assert.equal(typeof cap.hasWeeklyCap, "boolean");
      assert.equal("weekly" in cap, false, "the fitted allowance stays local");
    }
    assert.ok(plans.tiers.includes(p.tier), `${p.id} tier`);
    for (const w of Object.values(p.windows)) {
      for (const [mid, pts] of Object.entries(w.points)) {
        assert.ok(!p.notOnPlan[mid], `${p.id} shows ${mid}`);
        for (const pt of pts) assert.ok(pt.lo <= pt.tasks && pt.tasks <= pt.hi, `${p.id} ${mid} ${pt.effort}: ${pt.lo} <= ${pt.tasks} <= ${pt.hi}`);
      }
    }
  }
  const claudePro = d.plans.find((p) => p.id === "claude-pro");
  assert.equal(claudePro.windows.weekly.points["claude-fable-5-2"], undefined);
  const googlePro = d.plans.find((p) => p.id === "google-pro");
  assert.equal(googlePro.windows.weekly.points["gemini-4-carbon"], undefined);
  const max = d.plans.find((p) => p.id === "claude-max-5x");
  assert.match(max.caps["claude-fable-5-2"].assumption, /doesn't publish/);
  assert.match(d.plans.find((p) => p.id === "chatgpt-plus").windows.session.assumption, /assumes/);
});

test("meterCost adjusts included usage per call before fitting a mixed window", () => {
  const rates = { newer: { factor: 3 } };
  const events = ["older", "newer"].map((slug, t) => ({ slug, t: t + 1, dollars: meterCost(12, slug, rates) }));
  const window = measureWindow([{ t: 0, pct: 0 }, { t: 2, pct: 10 }], events);
  assert.equal(fitValue([window]).perPercent, 1.6);
  assert.equal(meterCost(null, "newer", rates), null);
  assert.throws(() => meterCost(1, "bad", { bad: { factor: 0 } }), /Invalid/);
});

test("Standard Astra usage applies once to both limits and all quartiles, leaving API costs intact", () => {
  const read = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
  const plans = read("src/usage/plans.json");
  const aa = read("scripts/usage/aa-snapshot.json");
  // Synthetic inputs let this run on a clean checkout without access to meter history.
  const sample = { perPercent: 1, lo: 0.8, hi: 1.2 };
  const fit = { factors: { "gpt-6-3-astra": 3 }, plans: Object.fromEntries(plans.plans.map(p =>
    [p.id, { weekly: sample, session: sample, fable: sample }])) };
  const current = "gpt-6-3-astra";
  const previous = "gpt-6-2-astra";
  assert.deepEqual(aa.prices[current], aa.prices[previous]);
  assert.throws(() => buildData(aa, { ...fit, factors: {} }, plans), /Refit/);
  const data = buildData(aa, fit, plans);
  let count = 0;
  for (const plan of plans.plans.filter(p => p.company === "openai")) {
    for (const [wid, spec] of Object.entries(plan.windows)) {
      const window = data.plans.find(p => p.id === plan.id).windows[wid];
      const baseline = resolveWindow(spec, fit);
      for (const [id, factor] of [[current, 3], [previous, 1], ["gpt-6-2-sol", 1]]) {
        const model = data.models.find(m => m.id === id);
        for (const point of window.points[id]) {
          const cost = aa.models.find(r => r.model === model.name && r.effort === point.effort).costPerTask;
          assert.equal(model.efforts.find(e => e.effort === point.effort).costPerTask, cost);
          for (const key of ["lo", "value", "hi"]) {
            const expected = baseline[key] * factor / cost;
            const actual = point[key === "value" ? "tasks" : key];
            assert.ok(Math.abs(actual - expected) <= (expected >= 100 ? 0.50001 : 0.05001));
          }
        }
      }
      count++;
    }
  }
  assert.equal(count, 5);
});

test("meter checks isolate dominant models without selecting on the proposed multiplier", () => {
  const points = [0, 3, 5, 10, 15, 20, 0, 5, 95, 100].map((pct, t) => ({ pct, t }));
  const events = [
    { t: 0, slug: "outside", raw: 9, dollars: 9 },
    { t: 1, slug: "new", raw: 12, dollars: 4 },
    { t: 2, slug: "old", raw: 3, dollars: 3 },
    { t: 3, slug: "new", raw: 6, dollars: 2 },
    { t: 3, slug: "other", raw: 6, dollars: 6 },
    { t: 4, slug: "unknown", raw: null, dollars: null },
    { t: 4, slug: "bad", raw: 7, dollars: 7 },
    { t: 7, slug: "old", raw: 5, dollars: 5 },
    { t: 8, slug: "jump", raw: 50, dollars: 50 },
    { t: 9, slug: "saturated", raw: 5, dollars: 5 },
  ];
  assert.deepEqual(modelChecks([points], events.reverse()), {
    new: { blocks: 1, raw: 3, adjusted: 1.4 }, old: { blocks: 1, raw: 1, adjusted: 1 },
  });
});
