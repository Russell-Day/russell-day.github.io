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
  none: 'No thinking', low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Max', persistent: 'Persistent',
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

/**
 * The x domain for a tier and window: every point any of its plans has, whatever the reader
 * filtered, so the axis holds still while models and levels are switched; padded and widened
 * to whole decades' 1-3 steps.
 */
export function xDomain(data: UsageData, tier: number, window: WindowId): [number, number] {
  const xs: number[] = [];
  for (const p of plansAt(data, tier)) {
    for (const pts of Object.values(p.windows[window]?.points ?? {})) for (const pt of pts) if (pt.tasks > 0) xs.push(pt.tasks);
  }
  if (!xs.length) return [1, 10];
  return [stepDown(Math.min(...xs) / 1.15), stepUp(Math.max(...xs) * 1.15)];
}

const STEPS = [1, 3];
function stepDown(x: number): number {
  const d = 10 ** Math.floor(Math.log10(x));
  for (let i = STEPS.length - 1; i >= 0; i--) if (STEPS[i] * d <= x) return STEPS[i] * d;
  return d;
}
function stepUp(x: number): number {
  const d = 10 ** Math.floor(Math.log10(x));
  for (const s of [...STEPS, 10]) if (s * d >= x) return s * d;
  return 10 * d;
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

/** Log ticks at 1, 3 per decade inside the domain (1, 2, 5 when the domain is short). */
export function logTicks([d0, d1]: [number, number]): number[] {
  const decades = Math.log10(d1 / d0);
  const steps = decades < 1.5 ? [1, 2, 5] : [1, 3];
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
 * (1, 10, 100…), else every 2nd, 3rd… decade. `px` maps a value to its x position.
 */
export function fitTicks(ticks: number[], px: (v: number) => number, minGap: number): number[] {
  const fits = (t: number[]) => t.every((v, i) => i === 0 || Math.abs(px(v) - px(t[i - 1])) >= minGap);
  if (fits(ticks)) return ticks;
  const decades = ticks.filter((v) => Number.isInteger(Math.log10(v)));
  for (let k = 1; k <= decades.length; k++) {
    const t = decades.filter((_, i) => i % k === 0);
    if (fits(t)) return t;
  }
  return decades.slice(0, 1);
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

// Bar chart: one group per model, one bar per thinking level, on a linear axis from 0.

/** Short names under the bars; the full name is in each bar's label. */
export const EFFORT_SHORT: Record<Effort, string> = {
  none: 'N', low: 'L', medium: 'M', high: 'H', xhigh: 'X', max: 'Mx', persistent: 'P',
};

const top = (s: Series) => Math.max(...s.points.map((p) => p.tasks));

/** Groups ordered by each model's largest bar, fewest tasks first, so the tallest group is last. */
export function barOrder(series: Series[]): Series[] {
  return [...series].sort((a, b) => top(a) - top(b) || a.model.name.localeCompare(b.model.name));
}

const FADE = [1, 0.78, 0.58, 0.42, 0.32, 0.25, 0.2];
/** Fill opacity for a level: solid at the lightest level shown, fading as thinking goes up. */
export function barFade(efforts: Effort[], effort: Effort): number {
  const i = EFFORT_ORDER.filter((e) => efforts.includes(e)).indexOf(effort);
  return FADE[Math.min(Math.max(i, 0), FADE.length - 1)];
}

/** Ticks from 0 in steps of 1, 2, 2.5 or 5 × 10ⁿ, about `target` of them, the last at or above `max`. */
export function linTicks(max: number, target = 5): number[] {
  if (!(max > 0)) return [0, 1];
  const raw = max / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw * 0.999)!;
  const out: number[] = [];
  for (let i = 0; i * step < max * 0.9999 || i === 0; i++) out.push(Number((i * step).toPrecision(6)));
  out.push(Number((out.length * step).toPrecision(6)));
  return out;
}

/**
 * Where the bar axis stops. Normally at the tick above the largest bar; but when one model's
 * largest bar is more than `ratio` times every other model's, the axis fits the runner-up and
 * that model's taller bars are drawn broken, so the rest stay readable.
 */
export function barAxis(series: Series[], ratio = 3): { ticks: number[]; broken: boolean } {
  const tops = series.map(top).sort((a, b) => b - a);
  const broken = tops.length > 1 && tops[0] > ratio * tops[1];
  return { ticks: linTicks(broken ? tops[1] : tops[0] ?? 0), broken };
}

export interface FrontPoint {
  seriesId: string;
  effort: Effort;
  tasks: number;
  score: number;
}

/**
 * The Pareto front of the Dots chart: the points no other point beats on both tasks and score.
 * Ordered from most tasks to fewest (left to right on the reversed axis), so it draws as one line.
 */
export function paretoFront(series: Series[]): FrontPoint[] {
  const points = series.flatMap((s) =>
    s.points.filter((p) => p.tasks > 0).map((p) => ({ seriesId: s.model.id, effort: p.effort, tasks: p.tasks, score: p.score })));
  points.sort((a, b) => b.tasks - a.tasks || b.score - a.score);
  const front: FrontPoint[] = [];
  let best = -Infinity;
  for (const p of points) {
    const last = front[front.length - 1];
    // A point on exactly the same spot as a front point is not beaten either, so it joins the front too.
    if (p.score > best || (last && p.tasks === last.tasks && p.score === last.score)) {
      front.push(p);
      best = p.score;
    }
  }
  return front;
}
