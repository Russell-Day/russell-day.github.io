// Tests for the /usage page's pure chart helpers (src/usage/chart.ts; Node strips its types).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  nearest, overlapping, tipPosition, view, effortsIn, xDomain, yDomain, xScale, yScale, logTicks, taskTicks, fmtCost, fmtTasks, fmtDollars, fmtDay, spreadLabels, plansAt, fitTicks, rangeText,
  barOrder, barFade, barAxis, paretoFront, EFFORT_SHORT, EFFORT_ORDER,
} from '../../src/usage/chart.ts';

const data = JSON.parse(fs.readFileSync(new URL('../../src/usage/data.json', import.meta.url)));
const all = (window = 'weekly', tier = 20) => ({ tier, window, efforts: effortsIn(data), off: [] });

test('view: each tier shows one plan per company, models not on it greyed with a reason', () => {
  for (const tier of data.tiers) {
    const { series, rows } = view(data, all('weekly', tier));
    assert.equal(rows.length, data.models.length, 'one sidebar row per model');
    for (const s of series) assert.equal(s.plan.tier, tier);
    for (const r of rows.filter((r) => r.state === 'absent')) assert.ok(r.reason, `${r.model.id} at $${tier} has a reason`);
  }
  const r20 = view(data, all('weekly', 20)).rows;
  assert.match(r20.find((r) => r.model.id === 'claude-fable-5-2').reason, /Fable/);
  assert.equal(r20.find((r) => r.model.id === 'gemini-4-carbon').state, 'absent');
});

test('view: plans with no 5-hour limit drop out of the 5-hour view with their own reason', () => {
  const { series, rows } = view(data, all('session', 200));
  assert.ok(!series.some((s) => s.plan.id === 'claude-ultra'));
  assert.equal(rows.find((r) => r.model.id === 'claude-opus-5-5').reason, data.plans.find((p) => p.id === 'claude-ultra').noSession);
});

test('view: switched-off models and filtered levels leave the chart but keep their row', () => {
  const sel = { ...all(), off: ['claude-opus-5-5'], efforts: ['high'] };
  const { series, rows } = view(data, sel);
  assert.ok(!series.some((s) => s.model.id === 'claude-opus-5-5'));
  assert.equal(rows.find((r) => r.model.id === 'claude-opus-5-5').state, 'off');
  for (const s of series) for (const p of s.points) assert.equal(p.effort, 'high');
});

test('xDomain holds every point of the tier and window, when all filters are on', () => {
  for (const tier of data.tiers) {
    for (const w of ['weekly', 'session']) {
      const [d0, d1] = xDomain(view(data, all(w, tier)).series);
      assert.ok(d0 > 0 && d0 < d1);
      for (const p of plansAt(data, tier)) {
        for (const pts of Object.values(p.windows[w]?.points ?? {})) {
          for (const pt of pts) assert.ok(pt.tasks >= d0 && pt.tasks <= d1, `${p.id} ${pt.tasks} in [${d0}, ${d1}]`);
        }
      }
    }
  }
});

test('xDomain follows visible models and thinking levels on the $200 weekly chart', () => {
  const sel = { ...all('weekly', 200), efforts: ['low', 'medium', 'high', 'xhigh'],
    off: ['claude-sonnet-5-5', 'gpt-6-2-astra', 'gemini-4-carbon', 'gemini-4-argon'] };
  const initial = xDomain(view(data, sel).series);
  const filtered = { ...sel, off: [...sel.off, 'claude-fable-5-2'] };
  const { series } = view(data, filtered);
  const domain = xDomain(series);
  assert.ok(domain[0] > initial[0]);
  assert.ok(xDomain(view(data, { ...filtered, efforts: ['low'] }).series)[0] > domain[0]);
  const x = xScale(domain, [0, 100]);
  const positions = series.flatMap((s) => s.points.map((p) => x(p.tasks)));
  assert.equal(Math.round(Math.min(...positions)), 4);
  assert.equal(Math.round(Math.max(...positions)), 96);
});

test('xDomain centers a lone count and leaves readable ticks for narrow selections', () => {
  assert.deepEqual(xDomain([]), [1, 10]);
  for (const tasks of [0.8, 1, 18, 300, 128073]) {
    const domain = xDomain([{ points: [{ tasks }, { tasks }] }]);
    assert.equal(Math.round(xScale(domain, [0, 100])(tasks)), 50);
    assert.ok(logTicks(domain).length >= 2);
  }
});

test('xScale is reversed log: more tasks sit further left', () => {
  const x = xScale([1, 1000], [0, 300]);
  assert.equal(x(1000), 0);
  assert.equal(x(1), 300);
  assert.equal(Math.round(x(10)), 200);
  assert.ok(x(500) < x(50));
});

test('yScale and yDomain', () => {
  const y = yScale([0, 100], [400, 0]);
  assert.equal(y(0), 400);
  assert.equal(y(100), 0);
  const [y0, y1] = yDomain(data);
  assert.equal(y0 % 10, 0);
  assert.equal(y1 % 10, 0);
  for (const m of data.models) for (const e of m.efforts) assert.ok(e.score > y0 && e.score < y1);
});

test('logTicks: 1-3 per decade, 1-2-5 on short domains', () => {
  assert.deepEqual(logTicks([1, 1000]), [1, 3, 10, 30, 100, 300, 1000]);
  assert.deepEqual(logTicks([10, 300]), [10, 20, 50, 100, 200]);
});

test('a tight phone axis keeps useful minor labels even with no powers of ten in range', () => {
  for (const domain of [[110, 990], [330, 2109]]) {
    const x = xScale(domain, [25, 272]);
    const ticks = fitTicks(logTicks(domain), x, 40);
    assert.ok(ticks.length >= 2);
    for (let i = 1; i < ticks.length; i++) assert.ok(x(ticks[i - 1]) - x(ticks[i]) >= 40);
  }
});

test('a phone axis retains an outer tick when its label clears the nearest power of ten', () => {
  const domain = [12.6, 100300];
  const x = xScale(domain, [25, 342]);
  assert.deepEqual(fitTicks(logTicks(domain), x, 39.1), [30, 100, 1000, 10000, 100000]);
  assert.deepEqual(fitTicks(logTicks(domain), x, 35.65), [30, 100, 300, 1000, 3000, 10000, 30000, 100000]);
});

test('a wide plot adds a tick beyond the last Fable point without pushing the data left', () => {
  const domain = [12.6, 100300];
  const desktop = taskTicks(domain, xScale(domain, [44, 900]), 44);
  assert.deepEqual(desktop.slice(0, 3), [15, 30, 100]);
  assert.deepEqual(taskTicks(domain, xScale(domain, [25, 342]), 35.65), [30, 100, 300, 1000, 3000, 10000, 30000, 100000]);
  const wide = [12.6, 78000];
  assert.equal(taskTicks(wide, xScale(wide, [44, 900]), 44).at(-1), 70000);
});

test('API costs use cents or two significant digits for small fractions of a dollar', () => {
  assert.equal(fmtCost(3.1), '$3.10');
  assert.equal(fmtCost(0.1), '$0.10');
  assert.equal(fmtCost(0.0713), '$0.071');
  assert.equal(fmtCost(0.0056), '$0.0056');
});

test('formats', () => {
  assert.equal(fmtTasks(4.54), '4.5');
  assert.equal(fmtTasks(45.4), '45');
  assert.equal(fmtTasks(4540), '4.5k');
  assert.equal(fmtTasks(45400), '45k');
  assert.equal(fmtDollars(1902.4), '$1,902');
  assert.equal(fmtDay('2026-11-18'), 'Nov 18');
});

test('spreadLabels keeps order, a minimum gap and the bounds', () => {
  const out = spreadLabels([{ id: 'a', y: 50 }, { id: 'b', y: 51 }, { id: 'c', y: 52 }, { id: 'd', y: 199 }], 10, 0, 200);
  assert.ok(out.b - out.a >= 10 && out.c - out.b >= 10);
  assert.ok(out.a < out.b && out.b < out.c && out.c < out.d);
  assert.ok(out.d <= 200 && out.a >= 0);
});

test('fitTicks keeps every tick label apart at phone and desktop widths', () => {
  for (const tier of [20, 100, 200]) {
    for (const win of ['weekly', 'session']) {
      const xd = xDomain(view(data, all(win, tier)).series);
      for (const [w, gap] of [[320, 11 * 3.4], [390, 11 * 3.4], [760, 12 * 3.4], [1440, 12 * 3.4]]) {
        const x = xScale(xd, [34, w - 112]);
        const t = taskTicks(xd, x, gap);
        assert.ok(t.length >= 1, `${tier} ${win} ${w}: no ticks`);
        for (let i = 1; i < t.length; i++) assert.ok(Math.abs(x(t[i]) - x(t[i - 1])) >= gap, `${tier} ${win} ${w}: ${t[i - 1]}/${t[i]}`);
      }
    }
  }
  const x = (v) => Math.log10(v) * 100;
  assert.deepEqual(fitTicks([1, 3, 10, 30, 100], x, 40), [1, 3, 10, 30, 100]);
  assert.deepEqual(fitTicks([1, 3, 10, 30, 100], x, 80), [1, 10, 100]);
  assert.deepEqual(fitTicks([1, 3, 10, 30, 100, 300, 1000], x, 150), [1, 100]);
});

test('rangeText names where each range comes from, including the Fable gauge', () => {
  const plan = (id) => data.plans.find((p) => p.id === id);
  const fable = data.models.find((m) => m.id === 'claude-fable-5-2');
  const opus = data.models.find((m) => m.id === 'claude-opus-5-5');
  assert.equal(rangeText(plan('claude-max-5x'), 'weekly', fable), 'scaled from Claude Pro’s weekly estimate, with Claude Ultra’s Fable 5.2 cap');
  assert.equal(rangeText(plan('claude-max-5x'), 'weekly', opus), 'scaled from Claude Pro’s weekly estimate');
  assert.match(rangeText(plan('claude-max-5x'), 'session', fable), /^scaled from Claude Pro’s 5-hour estimate, with Claude Ultra’s Fable 5.2 cap$/);
  const ultra = data.plans.find((p) => p.name === 'Claude Ultra');
  assert.equal(rangeText(ultra, 'weekly', fable), 'middle 50% of estimates, with the Fable 5.2 cap');
  assert.equal(rangeText(ultra, 'weekly', opus), 'middle 50% of estimates');
  const sol = data.models.find((m) => m.id === 'gpt-6-2-sol');
  assert.equal(rangeText(plan('chatgpt-plus'), 'session', sol), 'scaled from ChatGPT Pro 100’s weekly estimate');
  assert.equal(rangeText(plan('google-ultra-5x'), 'session', data.models.find((m) => m.id === 'gemini-4-neon')), 'scaled from Google AI Pro’s 5-hour estimate');
  // Every extrapolated window names a source window that the source plan really has.
  for (const p of data.plans) for (const [id, w] of Object.entries(p.windows)) {
    if (w?.kind !== 'extrapolated') continue;
    const src = data.plans.find((q) => q.name === w.basedOn);
    assert.ok(src?.windows[w.basedOnWindow], `${p.name} ${id}: ${w.basedOn} has no ${w.basedOnWindow} window`);
  }
});

test('detail cards clear points and guides, or move below a narrow chart', () => {
  const low = { x: 790, y: 530 };
  const high = { x: 790, y: 120 };
  assert.deepEqual(tipPosition([high], high, 900, 600, 180), { left: 510, top: 420 });
  assert.deepEqual(tipPosition([low, high], high, 900, 600, 180), { left: 510, top: 420 });
  assert.deepEqual(tipPosition([low], low, 900, 600, 180), { left: 68, top: 14 });
  assert.equal(tipPosition([high], high, 330, 300, 180), undefined);
});

test('the closest dot wins even when the hit areas overlap', () => {
  const dots = [{ x: 9, y: 6 }, { x: 12, y: 7 }];
  assert.equal(nearest(dots, 10, 6, 16), dots[0]);
  assert.equal(nearest(dots, 12, 7, 16), dots[1]);
  assert.equal(nearest(dots, 30, 24, 16), null);
});

test('the model list explains missing effort scores', () => {
  for (const effort of effortsIn(data)) {
    const { series, rows } = view(data, { ...all(), efforts: [effort] });
    assert.deepEqual(rows.filter(r => r.state === 'on').map(r => r.model), series.map(s => s.model));
    for (const row of rows.filter(r => r.state === 'absent')) assert.ok(row.reason);
  }
});

test('a tap includes touching dots, with the nearest result first and the guides on it', () => {
  const dots = [{ x: 10, y: 30 }, { x: 11.3, y: 30 }, { x: 11.3, y: 30 }, { x: 19, y: 30 }];
  const hit = nearest(dots, 11.3, 30, 18);
  assert.deepEqual(overlapping(dots, hit, 3.4), [dots[1], dots[0], dots[2]]);
  assert.deepEqual(overlapping(dots, hit, 4), [dots[1], dots[0], dots[2], dots[3]]);
});

test('barOrder: groups go from the fewest tasks to the most, by each model\'s largest bar', () => {
  const { series } = view(data, { tier: 200, window: 'weekly', efforts: ['low', 'medium', 'high', 'xhigh'], off: [] });
  const tops = barOrder(series).map((s) => Math.max(...s.points.map((p) => p.tasks)));
  assert.deepEqual(tops, [...tops].sort((a, b) => a - b));
  assert.equal(barOrder(series).length, series.length);
  assert.notEqual(barOrder(series), series, 'does not sort the caller\'s array');
});

test('barFade: solid at the lightest level shown, fading as thinking goes up', () => {
  const efforts = ['low', 'medium', 'high', 'xhigh'];
  const fades = efforts.map((e) => barFade(efforts, e));
  assert.equal(fades[0], 1);
  for (let i = 1; i < fades.length; i++) assert.ok(fades[i] < fades[i - 1]);
  assert.equal(barFade(['high'], 'high'), 1, 'one level shown: solid');
  const every = EFFORT_ORDER.map((e) => barFade(EFFORT_ORDER, e));
  assert.ok(every.every((f, i) => f > 0 && (i === 0 || f < every[i - 1])));
  for (const e of EFFORT_ORDER) assert.ok(EFFORT_SHORT[e]);
});

test('model colors are distinct and the names and faintest bars stay legible in both themes', () => {
  const css = fs.readFileSync(new URL('../../src/usage/usage.css', import.meta.url), 'utf8');
  const faintest = Math.min(...EFFORT_ORDER.map(e => barFade(EFFORT_ORDER, e)));
  const themes = [...css.matchAll(/:root(?:\[data-theme='dark'\])?\s*\{([^}]*--bg:[^}]*)\}/g)];
  assert.equal(themes.length, 2);
  for (const [, theme] of themes) {
    const dark = theme.includes('--bg: #000;');
    const colors = new Set();
    for (const { id } of data.models) {
      const hex = theme.match(new RegExp(`--${id}: #([0-9a-f]{6});`))?.[1];
      assert.ok(hex, id);
      assert.ok(!colors.has(hex), `${id} reuses #${hex}`);
      colors.add(hex);
      for (const [opacity, minimum] of [[1, 4.5], [faintest, 3]]) {
        const [r, g, b] = hex.match(/../g).map(pair => {
          const channel = opacity * parseInt(pair, 16) / 255 + (dark ? 0 : 1 - opacity);
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const contrast = dark ? (luminance + 0.05) / 0.05 : 1.05 / (luminance + 0.05);
        assert.ok(contrast >= minimum, `${id} #${hex} at ${opacity} opacity has contrast ${contrast}`);
      }
    }
  }
});

test('barAxis keeps every visible task count on one scale, including Luna', () => {
  for (const tier of data.tiers) {
    for (const win of ['weekly', 'session']) {
      const { series } = view(data, all(win, tier));
      const { ticks, fraction } = barAxis(series);
      assert.equal(ticks[0], 1);
      for (const [i, tick] of ticks.entries()) assert.equal(tick, 10 ** i);
      const heights = series.flatMap((s) => s.points.map((p) => fraction(p.tasks)));
      if (!heights.length) continue;
      assert.ok(Math.min(...heights) > 0);
      assert.ok(Math.max(...heights) <= 1 && Math.max(...heights) > 0.75);
      assert.ok(Math.abs(fraction(100) - 2 * fraction(10)) < 1e-10);
    }
  }
});

test('small counts remain distinguishable on phone bars even alongside a much larger model', () => {
  const { ticks, fraction } = barAxis([{ points: [18, 29, 69, 85, 69979].map(tasks => ({ tasks })) }]);
  assert.deepEqual(ticks, [1, 10, 100, 1000, 10000, 100000]);
  const widths = [18, 29, 69, 85].map(tasks => Math.round(fraction(tasks) * 160));
  assert.ok(widths[0] >= 40);
  assert.equal(new Set(widths).size, 4);
  assert.deepEqual(barAxis([]).ticks, [1, 10]);
  const tiny = barAxis([{ points: [{ tasks: 0.8 }] }]);
  assert.ok(tiny.fraction(0.8) > 0 && tiny.fraction(0.8) <= 1);
  assert.equal(tiny.fraction(0), 0);
});

test('paretoFront keeps the points nothing beats on both tasks and score, most tasks first', () => {
  const mk = (id, pts) => ({ model: { id }, points: pts.map(([effort, tasks, score]) => ({ effort, tasks, score })) });
  const ids = (f) => f.map((p) => `${p.seriesId}:${p.effort}`);
  // A single point is its own front.
  assert.deepEqual(ids(paretoFront([mk('a', [['low', 100, 30]])])), ['a:low']);
  // A dominated model (fewer tasks and a lower score at every level) is left out.
  assert.deepEqual(ids(paretoFront([mk('a', [['low', 100, 30], ['high', 50, 40]]), mk('b', [['low', 80, 25], ['high', 40, 35]])])), ['a:low', 'a:high']);
  // Two models crossing: each owns one end of the front.
  assert.deepEqual(ids(paretoFront([mk('a', [['low', 1000, 20], ['high', 100, 30]]), mk('b', [['low', 500, 25], ['high', 50, 50]])])),
    ['a:low', 'b:low', 'a:high', 'b:high']);
  // Same tasks keeps only the higher score.
  assert.deepEqual(ids(paretoFront([mk('a', [['low', 100, 30]]), mk('b', [['low', 100, 35]])])), ['b:low']);
  // Whole-number scores: a tie on score stays on the front even with fewer tasks (Fable at 62 next to Astra at 62).
  assert.deepEqual(ids(paretoFront([mk('astra', [['xhigh', 300, 62]]), mk('fable', [['high', 80, 62], ['xhigh', 40, 62]])])),
    ['astra:xhigh', 'fable:high', 'fable:xhigh']);
  // Identical points both stay on the front, in either order.
  assert.deepEqual(ids(paretoFront([mk('a', [['low', 100, 30]]), mk('b', [['high', 100, 30]])])), ['a:low', 'b:high']);
  assert.deepEqual(ids(paretoFront([mk('b', [['high', 100, 30]]), mk('a', [['low', 100, 30]])])), ['b:high', 'a:low']);
  // A lower score with fewer tasks is still beaten.
  assert.deepEqual(ids(paretoFront([mk('a', [['low', 100, 30]]), mk('b', [['low', 90, 29]])])), ['a:low']);
  // Points with no tasks and an empty chart give nothing.
  assert.deepEqual(paretoFront([mk('a', [['low', 0, 90]])]), []);
  assert.deepEqual(paretoFront([]), []);
});

test('paretoFront on the real $100 weekly view runs from the most tasks up to the top score', () => {
  const { series } = view(data, all('weekly', 100));
  const front = paretoFront(series);
  assert.ok(front.length >= 2);
  for (let i = 1; i < front.length; i++) {
    assert.ok(front[i].tasks <= front[i - 1].tasks && front[i].score >= front[i - 1].score);
  }
  const pts = series.flatMap((s) => s.points);
  assert.equal(front.at(-1).score, Math.max(...pts.map((p) => p.score)));
  assert.equal(front[0].tasks, Math.max(...pts.map((p) => p.tasks)));
});
