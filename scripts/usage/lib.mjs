// Pure helpers for the AI plan usage data (russellday.dev/usage).
// No file or network access here, so every function is unit-tested in lib.test.mjs.

// AA writes the thinking level into the model name: "Claude Opus 5.5 (Max, Default Fallback)",
// "GPT-6.1 Terra (Non-reasoning)", "Gemini 4 Neon (Xhigh)". The first word inside the brackets is it.
const EFFORTS = ["none", "low", "medium", "high", "xhigh", "max", "persistent"];
export const EFFORT_LABEL = { none: "No thinking", low: "Low", medium: "Medium", high: "High", xhigh: "Extra high", max: "Max", persistent: "Persistent" };

export function effortOf(name) {
  const m = /\(([^),]+)/.exec(name ?? "");
  if (!m) return null;
  const w = m[1].trim().toLowerCase();
  if (w === "non-reasoning") return "none";
  return EFFORTS.includes(w) ? w : null;
}

// The model's name without the bracket: "Claude Opus 5.5 (Max, Default Fallback)" -> "Claude Opus 5.5".
export const baseName = (name) => String(name ?? "").replace(/\s*\(.*$/, "").trim();

export const effortRank = (e) => EFFORTS.indexOf(e);

// A model id as the agent logs write it, mapped to AA's slug of its family:
// "gpt-6.2-sol" -> "gpt-6-2-sol", "gemini-4-neon-high" -> "gemini-4-neon", "claude-opus-5-5" -> same.
export function logModelToSlug(model) {
  let s = String(model ?? "").toLowerCase().replace(/\./g, "-");
  s = s.replace(/-(non-reasoning|low|medium|high|xhigh|max|thinking)$/, "");
  return s;
}

// List-price dollars of one logged model call. Tokens: fresh (uncached) input, cache reads,
// cache writes, output (reasoning included). price: $ per million tokens from AA's `pricing`.
// writeMult, when given, prices cache writes at writeMult x input whatever AA lists (AA lists
// the 5-minute cache; Claude Code writes the 1-hour one). Without it: AA's price, else 1.25x.
export function callDollars(ev, price, { writeMult } = {}) {
  if (!price || price.input == null || price.output == null) return null;
  const hit = price.cacheHit ?? price.input;
  const write = writeMult != null ? price.input * writeMult : (price.cacheWrite ?? price.input * 1.25);
  return ((ev.fresh || 0) * price.input + (ev.cacheRead || 0) * hit + (ev.cacheWrite || 0) * write + (ev.output || 0) * price.output) / 1e6;
}

// Express both logged calls and benchmark tasks in the same units of included usage.
// The factor applies to the subscription meter only. API prices stay unchanged.
export function meterCost(dollars, slug, rates) {
  const factor = rates?.[slug]?.factor ?? 1;
  if (!Number.isFinite(factor) || factor <= 0) throw new Error(`Invalid usage factor for ${slug}`);
  return dollars == null ? null : dollars / factor;
}

// Meter readings -> windows. points: [{ t (ms), pct (0-100), reset (ms) }]. A window is one reset
// time (rounded to the hour: logged resets drift by seconds); inside it points are sorted by time.
export function groupWindows(points) {
  const byReset = new Map();
  for (const p of points) {
    if (!Number.isFinite(p.t) || !Number.isFinite(p.pct) || !Number.isFinite(p.reset)) continue;
    const k = Math.round(p.reset / 3_600_000);
    if (!byReset.has(k)) byReset.set(k, []);
    byReset.get(k).push(p);
  }
  return [...byReset.values()].map((ps) => ps.sort((a, b) => a.t - b.t)).sort((a, b) => a[0].t - b[0].t);
}

// One window's measurement: the meter's rise from its first to its last reading and the dollars
// logged in between. A drop inside a window (an early reset) restarts it from the low reading.
// events: [{ t, dollars, slug }] sorted or not.
export function measureWindow(win, events) {
  let start = win[0];
  for (let i = 1; i < win.length; i++) if (win[i].pct < win[i - 1].pct - 5) start = win[i];
  const end = win[win.length - 1];
  const rise = end.pct - start.pct;
  const bySlug = {};
  let dollars = 0;
  for (const e of events) {
    if (e.t <= start.t || e.t > end.t || e.dollars == null) continue;
    dollars += e.dollars;
    bySlug[e.slug] = (bySlug[e.slug] || 0) + e.dollars;
  }
  return { from: start.t, to: end.t, rise, dollars, bySlug };
}

// Local diagnostic, never used to set a rate. Compare equal-size meter changes
// dominated by a single model. Select on unadjusted cost so changing a proposed
// rate cannot change which blocks enter the comparison. The meter is rounded,
// so group multiple percentage points and avoid resets and saturated readings.
export function modelChecks(windows, events, { step = 5, share = 0.8 } = {}) {
  const calls = [...events].sort((a, b) => a.t - b.t);
  const byModel = new Map();
  for (const win of windows) {
    if (win.length < 2) continue;
    let start = win[0];
    let last = start.pct;
    let cursor = 0;
    let end = calls.length;
    while (cursor < end) {
      const mid = Math.floor((cursor + end) / 2);
      if (calls[mid].t <= start.t) cursor = mid + 1;
      else end = mid;
    }
    for (const point of win.slice(1)) {
      const rise = point.pct - start.pct;
      const reset = point.pct < last - 5;
      last = reset ? point.pct : Math.max(last, point.pct);
      if (!reset && rise < step && point.pct < 100) continue;
      const costs = new Map();
      let raw = 0, adjusted = 0;
      let valid = !reset && point.pct < 100 && rise <= step + 1 && rise >= step;
      while (cursor < calls.length && calls[cursor].t <= point.t) {
        const call = calls[cursor++];
        if (call.dollars == null) { valid = false; continue; }
        raw += call.raw;
        adjusted += call.dollars;
        costs.set(call.slug, (costs.get(call.slug) ?? 0) + call.raw);
      }
      if (valid && raw > 0) {
        for (const [slug, cost] of costs) {
          if (cost < share * raw) continue;
          if (!byModel.has(slug)) byModel.set(slug, []);
          byModel.get(slug).push({ raw: raw / rise, adjusted: adjusted / rise });
        }
      }
      start = point;
    }
  }
  return Object.fromEntries([...byModel].map(([slug, rows]) => {
    const median = key => round(wQuantile(rows.map(row => ({ v: row[key], w: 1 })), 0.5), 4);
    return [slug, { blocks: rows.length, raw: median("raw"), adjusted: median("adjusted") }];
  }));
}

// Weighted quantile of [{ v, w }].
export function wQuantile(xs, q) {
  const s = xs.filter((x) => Number.isFinite(x.v) && x.w > 0).sort((a, b) => a.v - b.v);
  if (!s.length) return null;
  const tot = s.reduce((a, x) => a + x.w, 0);
  let acc = 0;
  for (const x of s) { acc += x.w; if (acc >= q * tot) return x.v; }
  return s[s.length - 1].v;
}

// Dollars per 1% of the meter, from measured windows. Only windows that rose at least minRise
// points count (whole-percent meters make short rises noisy). value = the rise-weighted median
// of the per-window ratios (dollars / rise), lo/hi = their 25th/75th percentiles, so the value
// always sits inside its range and one window with unlogged use doesn't drag it; pooled = all
// dollars / all rise, kept for reference.
export function fitValue(measures, { minRise = 10 } = {}) {
  const ok = measures.filter((m) => m.rise >= minRise && m.dollars > 0);
  if (!ok.length) return null;
  const rise = ok.reduce((a, m) => a + m.rise, 0);
  const dollars = ok.reduce((a, m) => a + m.dollars, 0);
  const ratios = ok.map((m) => ({ v: m.dollars / m.rise, w: m.rise }));
  const mix = {};
  for (const m of ok) for (const [k, v] of Object.entries(m.bySlug)) mix[k] = (mix[k] || 0) + v;
  for (const k of Object.keys(mix)) mix[k] = round(mix[k] / dollars, 3);
  return {
    perPercent: round(wQuantile(ratios, 0.5), 4),
    lo: round(wQuantile(ratios, 0.25), 4),
    hi: round(wQuantile(ratios, 0.75), 4),
    pooled: round(dollars / rise, 4),
    windows: ok.length,
    risePoints: round(rise, 1),
    dollars: round(dollars, 0),
    from: new Date(Math.min(...ok.map((m) => m.from))).toISOString().slice(0, 10),
    to: new Date(Math.max(...ok.map((m) => m.to))).toISOString().slice(0, 10),
    mix,
  };
}

// A meter that more than one model moves (Claude Ultra's "Weekly · Fable" also rises in hours when only
// Opus runs). Pooling its whole rise onto one model's calls undercounts that model, so fit each
// reading-to-reading step as rise = a x (slug dollars) + b x (other dollars), least squares, no
// intercept. perPercent = 1 / a; lo/hi = quartiles of 1 / a over a seeded bootstrap of whole windows.
// Steps across a reset, a drop or a saturated (100%) reading are skipped.
export function jointFit(windows, events, slug, { boot = 400, seed = 7 } = {}) {
  const calls = events.filter((e) => e.dollars != null).sort((a, b) => a.t - b.t);
  const steps = [];
  let i = 0, wi = 0;
  for (const win of windows) {
    wi++;
    for (let k = 1; k < win.length; k++) {
      const a = win[k - 1], b = win[k];
      while (i > 0 && calls[i - 1].t > a.t) i--;
      while (i < calls.length && calls[i].t <= a.t) i++;
      let mine = 0, other = 0;
      let j = i;
      for (; j < calls.length && calls[j].t <= b.t; j++) (calls[j].slug === slug ? (mine += calls[j].dollars) : (other += calls[j].dollars));
      i = j;
      const rise = b.pct - a.pct;
      if (rise < 0 || b.pct >= 100 || (mine === 0 && other === 0 && rise === 0)) continue;
      steps.push({ t0: a.t, t1: b.t, rise, mine, other, w: wi });
    }
  }
  const solve = (ss) => {
    let s11 = 0, s12 = 0, s22 = 0, y1 = 0, y2 = 0;
    for (const s of ss) { s11 += s.mine * s.mine; s12 += s.mine * s.other; s22 += s.other * s.other; y1 += s.mine * s.rise; y2 += s.other * s.rise; }
    const det = s11 * s22 - s12 * s12;
    if (!(Math.abs(det) > 1e-12)) return null;
    return { a: (y1 * s22 - y2 * s12) / det, b: (s11 * y2 - s12 * y1) / det };
  };
  const mineSteps = steps.filter((s) => s.mine > 0);
  const c = solve(steps);
  if (!c || !(c.a > 0) || mineSteps.length < 3) return null;
  let r = seed >>> 0;
  const rand = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const draws = [];
  // Resample whole windows, not single steps: steps inside one window share a week's workload, so a
  // step-level bootstrap would report a far tighter range than the data supports.
  const groups = [...steps.reduce((m, s) => m.set(s.w, [...(m.get(s.w) || []), s]), new Map()).values()];
  for (let n = 0; n < boot; n++) {
    const pick = Array.from(groups, () => groups[Math.floor(rand() * groups.length)]).flat();
    const d = solve(pick);
    if (d && d.a > 0) draws.push({ v: 1 / d.a, w: 1 });
  }
  const dollars = mineSteps.reduce((x, s) => x + s.mine, 0);
  return {
    perPercent: round(1 / c.a, 4),
    lo: round(wQuantile(draws, 0.25), 4),
    hi: round(wQuantile(draws, 0.75), 4),
    otherPerPercent: c.b > 0 ? round(1 / c.b, 4) : null,
    windows: new Set(steps.map((s) => s.w)).size,
    steps: steps.length,
    slugSteps: mineSteps.length,
    risePoints: round(steps.reduce((x, s) => x + s.rise, 0), 1),
    dollars: round(dollars, 0),
    from: steps.length ? new Date(steps[0].t0).toISOString().slice(0, 10) : null,
    to: steps.length ? new Date(steps[steps.length - 1].t1).toISOString().slice(0, 10) : null,
    mix: { [slug]: 1 },
    method: "joint",
  };
}

export const round = (x, d = 2) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);

// Tasks a plan's window covers: (dollars the full window buys x the model's share cap) / AA's
// cost per task at that thinking level.
export function tasksPer(valueDollars, share, costPerTask) {
  if (!(valueDollars > 0) || !(costPerTask > 0) || !(share > 0)) return null;
  return (valueDollars * share) / costPerTask;
}

// ---- Page data (build-data.mjs) ----

// A plan window's dollar value from its spec in plans.json: { measured: "plan.window" } reads
// fit.local.json as is; { from: "plan.window", ratio } scales a measured window by a published ratio.
// Returns the full-window value (100 x dollars per 1%) with its quartile range.
export function resolveWindow(spec, fit) {
  const key = spec?.measured ?? spec?.from;
  const [plan, win] = String(key).split(".");
  const f = fit?.plans?.[plan]?.[win];
  if (!f) throw new Error(`no fit for ${key}`);
  if (spec.measured && spec.ratio != null) throw new Error(`${key}: a measured window takes no ratio`);
  let r = spec.ratio ?? 1;
  // shape: [a, b] -> also times a / b, two measured windows (e.g. a plan's own 5-hour / weekly).
  if (spec.shape) {
    const [a, b] = spec.shape.map((k) => { const [p, w] = k.split("."); const g = fit.plans?.[p]?.[w]; if (!g) throw new Error(`no fit for ${k}`); return g.perPercent; });
    r *= a / b;
  }
  return {
    value: f.perPercent * 100 * r, lo: f.lo * 100 * r, hi: f.hi * 100 * r,
    kind: spec.measured ? "measured" : "extrapolated", basis: key, ratio: spec.ratio ?? null, shape: spec.shape ?? null,
    source: spec.source ?? null, assumption: spec.assumption ?? null,
  };
}

// Dollars one model can use in one window of a plan, or null when the plan lacks the model or
// the window. A cap lowers it: `share` (a fraction of the weekly limit) and/or `weekly` (the
// model's own weekly meter, which also bounds any shorter window); the smallest wins, per quartile.
export function modelValue(plan, windowId, modelId, fit) {
  if (!plan.models?.includes(modelId) || !plan.windows?.[windowId]) return null;
  const w = resolveWindow(plan.windows[windowId], fit);
  const cap = plan.caps?.[modelId];
  if (!cap) return { value: w.value, lo: w.lo, hi: w.hi, capped: false };
  const parts = [w];
  if (cap.share != null && windowId === "weekly") parts[0] = { value: w.value * cap.share, lo: w.lo * cap.share, hi: w.hi * cap.share };
  if (cap.weekly) parts.push(resolveWindow(cap.weekly, fit));
  const min = (k) => Math.min(...parts.map((p) => p[k]));
  return { value: min("value"), lo: min("lo"), hi: min("hi"), capped: true };
}

// Each page model's AA rows, one per thinking level, lowest level first.
export function effortsFor(aaModels, aaName) {
  return aaModels
    .filter((r) => r.model === aaName && r.effort)
    .sort((a, b) => effortRank(a.effort) - effortRank(b.effort))
    .map((r) => ({ effort: r.effort, label: EFFORT_LABEL[r.effort], score: r.score, costPerTask: r.costPerTask }));
}

const sig = (x) => (x == null ? null : x >= 100 ? Math.round(x) : round(x, 1));

// aa-snapshot + fit + plans -> the page's data.json. Aggregates only.
export function buildData(aa, fit, plans, { built } = {}) {
  // A changed rate must be applied before aggregating the logged calls, too.
  for (const id of new Set([...Object.keys(plans.includedUsage ?? {}), ...Object.keys(fit.factors ?? {})])) {
    const rate = plans.includedUsage?.[id];
    if (!rate || rate.factor !== fit.factors?.[id]) throw new Error(`Refit logs for ${id} with the current usage factor`);
    if (!plans.sources[rate.source] || !plans.models.some(m => m.id === rate.relativeTo))
      throw new Error(`Missing source or baseline for ${id}`);
  }
  const models = plans.models.map((m) => {
    const efforts = effortsFor(aa.models, m.aa);
    if (!efforts.length) throw new Error(`no Artificial Analysis rows for ${m.aa}`);
    return { id: m.id, company: m.company, name: m.name, efforts };
  });
  const byId = Object.fromEntries(models.map((m) => [m.id, m]));
  const planName = Object.fromEntries(plans.plans.map((p) => [p.id, p.name]));
  const outPlans = plans.plans.map((p) => {
    const windows = {};
    for (const [wid, spec] of Object.entries(p.windows)) {
      const w = resolveWindow(spec, fit);
      const points = {};
      for (const mid of p.models) {
        const v = modelValue(p, wid, mid, fit);
        if (!v || !byId[mid]) continue;
        points[mid] = byId[mid].efforts.map((e) => {
          const cost = meterCost(e.costPerTask, mid, plans.includedUsage);
          const count = (limit) => sig(tasksPer(limit, 1, cost));
          return { effort: e.effort, score: e.score, tasks: count(v.value), lo: count(v.lo), hi: count(v.hi) };
        });
      }
      windows[wid] = {
        kind: w.kind,
        ...(w.kind === "measured" ? {} : { basedOn: planName[w.basis.split(".")[0]] ?? w.basis, basedOnWindow: w.basis.split(".")[1], ratio: w.ratio, source: w.source, ...(w.shape ? { shape: w.shape.map((k) => k.split(".")[1]) } : {}), ...(w.assumption ? { assumption: w.assumption } : {}) }),
        points,
      };
    }
    const caps = {};
    for (const [mid, cap] of Object.entries(p.caps ?? {})) {
      caps[mid] = { share: cap.share ?? null, hasWeeklyCap: !!cap.weekly, source: cap.source ?? null,
        ...(cap.weekly?.from ? { basedOn: planName[cap.weekly.from.split(".")[0]], ratio: cap.weekly.ratio } : {}),
        ...(cap.weekly?.assumption ? { assumption: cap.weekly.assumption } : {}) };
    }
    return { id: p.id, company: p.company, name: p.name, price: p.price, tier: p.tier, source: p.source,
      noSession: p.noSession ?? null, notOnPlan: p.notOnPlan ?? {}, caps, windows };
  });
  return {
    built: built ?? new Date().toISOString().slice(0, 10),
    aa: { fetched: aa.fetched, source: aa.source, intelligenceIndexVersion: aa.intelligenceIndexVersion },
    checked: plans.checked,
    includedUsage: plans.includedUsage ?? {},
    tiers: plans.tiers,
    companies: plans.companies,
    windows: [{ id: "weekly", label: "Weekly limit" }, { id: "session", label: "5-hour limit" }],
    models,
    plans: outPlans,
    sources: plans.sources,
    omitted: plans.omitted ?? [],
  };
}
