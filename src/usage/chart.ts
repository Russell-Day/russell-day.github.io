// Pure helpers for the /usage chart: what to draw for a selection, the reversed log x scale,
// ticks, number formats and label placement. No DOM, so scripts/usage/chart.test.mjs runs them.

export type Effort = 'none' | 'low' | 'medium' | 'high' | 'xhigh' | 'max' | 'persistent';
export type WindowId = 'weekly' | 'session';

export interface Point {
  effort: Effort;
  score: number;
  tasks: number;
  lo: number;
  hi: number;
}

export interface WindowData {
  kind: 'measured' | 'extrapolated';
  basedOn?: string;
  /** The source plan's window the figure was scaled from (weekly or session). */
  basedOnWindow?: WindowId;
  ratio?: number;
  source?: string;
  shape?: string[];
  assumption?: string;
  points: Record<string, Point[]>;
}

export interface Plan {
  id: string;
  company: string;
  name: string;
  price: number;
  tier: number;
  source: string;
  noSession: string | null;
  notOnPlan: Record<string, string>;
  caps: Record<string, { share: number | null; hasWeeklyCap: boolean; source: string | null; basedOn?: string; ratio?: number; assumption?: string }>;
  windows: Partial<Record<WindowId, WindowData>>;
}

export interface Model {
  id: string;
  company: string;
  name: string;
  efforts: { effort: Effort; label: string; score: number; costPerTask: number }[];
}

export interface UsageData {
  built: string;
  aa: { fetched: string; source: string; intelligenceIndexVersion: number | string | null };
  checked: string;
  includedUsage: Record<string, { relativeTo: string; factor: number; source: string }>;
  tiers: number[];
  companies: { id: string; name: string; app: string }[];
  windows: { id: WindowId; label: string }[];
  models: Model[];
  plans: Plan[];
  sources: Record<string, { url: string; title: string; checked: string }>;
  omitted: { name: string; why: string; source?: string }[];
}

export interface Selection {
  tier: number;
  window: WindowId;
  efforts: Effort[];
  off: string[]; // model ids the reader switched off
}

export interface Series {
  model: Model;
  plan: Plan;
  points: Point[];
}

export interface Row {
  model: Model;
  plan: Plan | null;
  state: 'on' | 'off' | 'absent';
  reason?: string; // why it is absent from this view
}

export const EFFORT_ORDER: Effort[] = ['none', 'low', 'medium', 'high', 'xhigh', 'max', 'persistent'];
export const EFFORT_LABEL: Record<Effort, string> = {
  none: 'None', low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Max', persistent: 'Persistent',
};

/** Each company's plan at a tier (none: the company sits that tier out). */
export function plansAt(data: UsageData, tier: number): Plan[] {
  return data.plans.filter((p) => p.tier === tier);
}

/**
 * What the chart and the sidebar show for a selection: one series per model the tier's plan
 * includes (and the reader left on), with only the chosen thinking levels; and one sidebar row
 * per model, with the reason when it can't be shown.
 */
export function view(data: UsageData, sel: Selection): { series: Series[]; rows: Row[] } {
  const plans = plansAt(data, sel.tier);
  const series: Series[] = [];
  const rows: Row[] = [];
  for (const model of data.models) {
    const plan = plans.find((p) => p.company === model.company) ?? null;
    let reason: string | undefined;
    if (!plan) reason = `No ${data.companies.find((c) => c.id === model.company)?.name ?? model.company} plan at $${sel.tier}`;
    else if (plan.notOnPlan[model.id]) reason = plan.notOnPlan[model.id];
    else if (!plan.windows[sel.window]) reason = plan.noSession ?? `No ${sel.window} limit`;
    const pts = plan?.windows[sel.window]?.points[model.id];
    if (!reason && !pts) reason = `Not on ${plan!.name}`;
    if (reason || !plan || !pts) {
      rows.push({ model, plan, state: 'absent', reason });
      continue;
    }
    if (!pts.some((p) => sel.efforts.includes(p.effort))) {
      rows.push({ model, plan, state: 'absent', reason: 'No score at this thinking level' });
      continue;
    }
    const on = !sel.off.includes(model.id);
    rows.push({ model, plan, state: on ? 'on' : 'off' });
    const points = pts.filter((p) => sel.efforts.includes(p.effort));
    if (on && points.length) series.push({ model, plan, points });
  }
  return { series, rows };
}

/** Thinking levels any model has, in order. */
export function effortsIn(data: UsageData): Effort[] {
  const have = new Set(data.models.flatMap((m) => m.efforts.map((e) => e.effort)));
  return EFFORT_ORDER.filter((e) => have.has(e));
}

/** Fit the visible task counts in log space, leaving room for the dots at each end. */
export function xDomain(series: Series[]): [number, number] {
  const tasks = series.flatMap((s) => s.points.map((p) => p.tasks)).filter((n) => n > 0);
  if (!tasks.length) return [1, 10];
  const lo = Math.log10(Math.min(...tasks));
  const hi = Math.log10(Math.max(...tasks));
  // Keep a lone point centered and avoid magnifying tiny differences.
  const margin = 0.04;
  const span = Math.max(0.6, (hi - lo) / (1 - 2 * margin));
  const pad = (span - (hi - lo)) / 2;
  return [10 ** (lo - pad), 10 ** (hi + pad)];
}

/** Y domain over every score on the page, in tens. */
export function yDomain(data: UsageData): [number, number] {
  const ys = data.models.flatMap((m) => m.efforts.map((e) => e.score));
  return [Math.max(0, Math.floor((Math.min(...ys) - 2) / 10) * 10), Math.ceil((Math.max(...ys) + 2) / 10) * 10];
}

/**
 * Reversed log scale: the most tasks sit at the left edge, the fewest at the right, so a
 * model's line climbs up and to the right as it thinks harder.
 */
export function xScale([d0, d1]: [number, number], [left, right]: [number, number]) {
  const a = Math.log10(d0);
  const b = Math.log10(d1);
  return (v: number) => right - ((Math.log10(Math.max(v, d0 / 10)) - a) / (b - a)) * (right - left);
}

export function yScale([d0, d1]: [number, number], [bottom, top]: [number, number]) {
  return (v: number) => bottom - ((v - d0) / (d1 - d0)) * (bottom - top);
}

/** Use more tick marks per decade when the selected counts cover a narrow range. */
export function logTicks([d0, d1]: [number, number], dense = false): number[] {
  const decades = Math.log10(d1 / d0);
  const steps = dense || decades < 1 ? [1, 1.5, 2, 3, 5, 7] : decades < 1.5 ? [1, 2, 5] : [1, 3];
  const out: number[] = [];
  for (let e = Math.floor(Math.log10(d0)); e <= Math.ceil(Math.log10(d1)); e++) {
    for (const s of steps) {
      const v = s * 10 ** e;
      if (v >= d0 * 0.999 && v <= d1 * 1.001) out.push(Number(v.toPrecision(3)));
    }
  }
  return out;
}

/**
 * Thins ticks so labels at least `minGap` px apart fit: all of them if they do, else decades only
 * (1, 10, 100…), else every 2nd, 3rd… decade. Short ranges can fit only minor ticks.
 */
export function fitTicks(ticks: number[], px: (v: number) => number, minGap: number): number[] {
  const fits = (t: number[]) => t.every((v, i) => i === 0 || Math.abs(px(v) - px(t[i - 1])) >= minGap);
  if (fits(ticks)) return ticks;
  const decades = ticks.filter((v) => Number.isInteger(Math.log10(v)));
  // Keep an outer tick when the nearest power of ten is far from the edge.
  if (decades.length >= 2 && fits(decades)) {
    const first = ticks[0];
    const last = ticks[ticks.length - 1];
    if (Math.abs(px(first) - px(decades[0])) >= minGap) decades.unshift(first);
    if (Math.abs(px(last) - px(decades[decades.length - 1])) >= minGap) decades.push(last);
    return decades;
  }
  if (decades.length < 2) {
    const spaced: number[] = [];
    for (const v of ticks) {
      if (!spaced.length || Math.abs(px(v) - px(spaced[spaced.length - 1])) >= minGap) spaced.push(v);
    }
    return spaced;
  }
  for (let k = 2; k <= decades.length; k++) {
    const t = decades.filter((_, i) => i % k === 0);
    if (fits(t)) return t;
  }
  return decades.slice(0, 1);
}

/** Fill wide gaps at the two ends without stretching the axis or dropping interior labels. */
export function taskTicks(domain: [number, number], px: (v: number) => number, minGap: number) {
  const ticks = fitTicks(logTicks(domain), px, minGap);
  const edges = logTicks(domain, true);
  const first = edges[0];
  const last = edges[edges.length - 1];
  if (first < ticks[0] && px(first) - px(ticks[0]) >= minGap) ticks.unshift(first);
  if (last > ticks[ticks.length - 1] && px(ticks[ticks.length - 1]) - px(last) >= minGap) ticks.push(last);
  return ticks;
}

// Describe the range without exposing any collection dates or sample history.
export function rangeText(plan: Plan, win: WindowId, model: { id: string; name: string }): string {
  const w = plan.windows[win];
  const cap = plan.caps[model.id];
  const limit = model.name.replace(/^Claude /, '') + ' cap';
  const capped = cap?.hasWeeklyCap ? `, with ${cap.basedOn ? cap.basedOn + '’s' : 'the'} ${limit}` : '';
  if (!w?.basedOn) return `middle 50% of estimates${capped}`;
  const period = w.basedOnWindow === 'weekly' ? 'weekly' : '5-hour';
  return `scaled from ${w.basedOn}’s ${period} estimate${capped}`;
}

/** 4.5, 45, 450, 4.5k, 45k: two significant figures, at least whole numbers above 10. */
export function fmtTasks(n: number): string {
  if (!Number.isFinite(n)) return '–';
  if (n >= 1000) {
    const k = n / 1000;
    return `${k >= 10 ? Math.round(k) : Number(k.toFixed(1))}k`;
  }
  if (n >= 10) return String(Math.round(n));
  return String(Number(n.toFixed(1)));
}

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const smallCosts = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumSignificantDigits: 2, maximumSignificantDigits: 2,
});

export function fmtCost(n: number) {
  return (n > 0 && n < 0.1 ? smallCosts : dollars).format(n);
}

export function fmtDollars(n: number): string {
  return `$${Math.round(n).toLocaleString('en-US')}`;
}

/** "2026-11-18" -> "Nov 18". */
export function fmtDay(iso: string | undefined): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/**
 * End labels without overlaps: each wants its own y; push them apart by at least `gap`
 * inside [top, bottom], keeping their order.
 */
export function spreadLabels(items: { id: string; y: number }[], gap: number, top: number, bottom: number): Record<string, number> {
  const s = [...items].sort((a, b) => a.y - b.y || a.id.localeCompare(b.id)).map((it) => ({ ...it }));
  for (let i = 0; i < s.length; i++) {
    const min = i === 0 ? top : s[i - 1].y + gap;
    if (s[i].y < min) s[i].y = min;
  }
  for (let i = s.length - 1; i >= 0; i--) {
    const max = i === s.length - 1 ? bottom : s[i + 1].y - gap;
    if (s[i].y > max) s[i].y = max;
  }
  return Object.fromEntries(s.map((it) => [it.id, it.y]));
}

/** Prefer the empty lower right. On a small plot, show the details below the chart. */
export function tipPosition(dots: { x: number; y: number }[], selected: { x: number; y: number },
  right: number, bottom: number, height: number) {
  const width = 264;
  const gap = 16;
  const left = 68;
  const top = 14;
  if (right - left < 2 * (width + gap) || bottom - top < height) return;
  // Slide along the bottom edge when the usual position would hide the vertical guide.
  const beside = Math.min(right - width, selected.x - width - gap);
  const candidates = [
    ...(beside >= left ? [{ left: beside, top: bottom - height }] : []),
    { left: right - width, top: bottom - height },
    { left, top },
    { left, top: bottom - height },
    { left: right - width, top },
  ];
  let best;
  let fewest = Infinity;
  for (const box of candidates) {
    const covers = (d: { x: number; y: number }) => d.x > box.left - gap && d.x < box.left + width + gap &&
      d.y > box.top - gap && d.y < box.top + height + gap;
    if (covers(selected)) continue;
    const crossesGuide = (selected.x >= box.left && selected.x <= box.left + width) ||
      (selected.y >= box.top && selected.y <= box.top + height);
    const count = dots.filter(covers).length + (crossesGuide ? 0.5 : 0);
    if (count < fewest) {
      best = box;
      fewest = count;
      if (!count) break;
    }
  }
  return best;
}

/** A later SVG circle must not steal the hit from a closer point. */
export function nearest<T extends { x: number; y: number }>(points: T[], x: number, y: number, radius: number) {
  let match: T | null = null;
  let distance = radius;
  for (const point of points) {
    const d = Math.hypot(point.x - x, point.y - y);
    if (d < distance) {
      match = point;
      distance = d;
    }
  }
  return match;
}

/** Keep the guide's point first, then include markers whose circles touch it. */
export function overlapping<T extends { x: number; y: number }>(dots: T[], hit: T, radius: number) {
  return [hit, ...dots.filter(d => d !== hit && Math.hypot(d.x - hit.x, d.y - hit.y) <= 2 * radius)];
}

// Bar chart: one group per model, one bar per thinking level, on a shared log scale.

/** Short names under the bars; the full name is in each bar's label. */
export const EFFORT_SHORT: Record<Effort, string> = {
  none: 'N', low: 'L', medium: 'M', high: 'H', xhigh: 'X', max: 'Mx', persistent: 'P',
};

const top = (s: Series) => Math.max(...s.points.map((p) => p.tasks));

/** Groups ordered by each model's largest bar, fewest tasks first, so the tallest group is last. */
export function barOrder(series: Series[]): Series[] {
  return [...series].sort((a, b) => top(a) - top(b) || a.model.name.localeCompare(b.model.name));
}

// Keep the fade smaller than the step between neighboring model shades.
const FADE = [1, 0.99, 0.98, 0.97, 0.96, 0.95, 0.94];
/** Fill opacity for a level: solid at the lightest level shown, fading as thinking goes up. */
export function barFade(efforts: Effort[], effort: Effort): number {
  const i = EFFORT_ORDER.filter((e) => efforts.includes(e)).indexOf(effort);
  return FADE[Math.min(Math.max(i, 0), FADE.length - 1)];
}

/** One log scale for all models. A tenfold increase adds the same length anywhere on the scale. */
export function barAxis(series: Series[]) {
  const counts = series.flatMap((s) => s.points.map((p) => p.tasks)).filter((n) => n > 0);
  // Normally start at one task. Leave a visible bar even for fractional estimates.
  const start = Math.min(0, Math.floor(Math.log10(Math.min(...counts) / 1.5)));
  // Include the next decade when it is within half a step of the largest bar.
  const peak = Math.log10(Math.max(10, ...counts));
  const end = Math.max(peak, Math.round(peak));
  const ticks = [];
  for (let i = start; i <= end; i++) ticks.push(10 ** i);
  const fraction = (tasks: number) => tasks > 0 ? (Math.log10(tasks) - start) / (end - start) : 0;
  return { ticks, fraction };
}

export interface FrontPoint {
  seriesId: string;
  effort: Effort;
  tasks: number;
  score: number;
}

/**
 * The Pareto front of the Dots chart: the points no other point beats on both tasks and score.
 * Scores are whole numbers (AA's API rounds them), so a point that ties the best score so far
 * counts as on the front: the rounding can't tell them apart (Russell, 2026-12-12).
 * Ordered from most tasks to fewest (left to right on the reversed axis), so it draws as one line.
 */
export function paretoFront(series: Series[]): FrontPoint[] {
  const points = series.flatMap((s) =>
    s.points.filter((p) => p.tasks > 0).map((p) => ({ seriesId: s.model.id, effort: p.effort, tasks: p.tasks, score: p.score })));
  points.sort((a, b) => b.tasks - a.tasks || b.score - a.score);
  const front: FrontPoint[] = [];
  let best = -Infinity;
  for (const p of points) {
    if (p.score >= best) {
      front.push(p);
      best = p.score;
    }
  }
  return front;
}
