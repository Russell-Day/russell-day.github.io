import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Check, X, SlidersHorizontal, ArrowCounterClockwise, DownloadSimple } from '@phosphor-icons/react';
import { useMedia } from '../components/hooks';
import { astra, data, source } from './common';
import { UsageHeader } from './UsageHeader';
import { PLOT, chartPng, fileName, saveOrShare, warmFonts, type CardText, type ChartKind } from './png';
import {
  EFFORT_LABEL, EFFORT_SHORT, barAxis, barFade, barOrder, effortsIn, fmtTasks, fitTicks, logTicks, nearest, overlapping, paretoFront, rangeText, plansAt, spreadLabels, view,
  xDomain, xScale, yDomain, yScale,
  type Effort, type Plan, type Selection, type Series, type WindowId,
} from './chart';

const AA_URL = 'https://artificialanalysis.ai/';
const ALL_EFFORTS = effortsIn(data);
// The view the page opens on and Reset returns to (Russell's pick, 2026-12-12).
const DEFAULT_TIER = 100;
const DEFAULT_EFFORTS: Effort[] = ALL_EFFORTS.filter((e) => e !== 'none' && e !== 'max' && e !== 'persistent');
const DEFAULT_OFF: string[] = ['claude-sonnet-5-5', 'gpt-6-2-astra', 'gemini-4-carbon', 'gemini-4-argon'];
const Y_DOMAIN = yDomain(data);
const costFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 4 });
const taskCost = (s: Series, effort: Effort) =>
  costFormat.format(s.model.efforts.find((e) => e.effort === effort)!.costPerTask);

const per = (w: WindowId) => (w === 'weekly' ? 'week' : '5 hours');
/** "Claude Opus 5.5" -> "Opus 5.5", "GPT-6.3 Astra" -> "Astra 6.3", "Gemini 4 Neon" -> "Neon". */
const shortName = (name: string) =>
  name.replace(/^GPT-(6(?:\.\d)?) Astra$/, 'Astra $1').replace(/^(Claude|Gemini 4|GPT-6(?:\.\d)?) /, '');
const barLabel = (s: Series, i: number, w: WindowId) =>
  `${s.model.name}, ${EFFORT_LABEL[s.points[i].effort]}: ${fmtTasks(s.points[i].tasks)} tasks per ${per(w)}`;

/** Width of an element, for drawing the SVG at its real size (server and first render: `initial`). */
function useWidth<T extends HTMLElement>(initial: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

interface Hover {
  s: Series;
  i: number;
  x: number;
  y: number;
}

/** `fixedWidth` draws the chart at that width whatever its box (the PNG card's offscreen copy). */
function Chart({ series, sel, highlight, empty, fixedWidth, fixedHeight, pareto = false }: {
  series: Series[]; sel: Selection; highlight: string | null; empty?: string; fixedWidth?: number; fixedHeight?: number; pareto?: boolean;
}) {
  const [wrapRef, measured] = useWidth<HTMLDivElement>(760);
  const width = fixedWidth ?? measured;
  const [picked, setHover] = useState<Hover | null>(null);
  const [pinned, setPinned] = useState(false);
  const [traced, setTraced] = useState<Series | null>(null);
  const clear = () => { setHover(null); setTraced(null); setPinned(false); };
  useEffect(clear, [series]);
  useEffect(() => {
    if (!pinned) return;
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') clear(); };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [pinned]);
  const narrow = width < 680;
  const H = fixedHeight ?? (narrow ? 370 : 520);
  const M = { left: narrow ? 27 : 34, right: narrow ? 77 : 126, top: 14, bottom: narrow ? 70 : 52 };
  // On a narrow chart the arrows get their own row above the axis title.
  const arrowY = narrow ? H - 28 : H - 8;
  const xd = xDomain(data, sel.tier, sel.window);
  const x = xScale(xd, [M.left, width - M.right]);
  const y = yScale(Y_DOMAIN, [H - M.bottom, M.top]);
  const fs = narrow ? 11 : 13;
  // Labels like "30k" are about 2.6 font sizes wide; keep a gap between neighbours.
  const xt = fitTicks(logTicks(xd), x, fs * 3.4);
  const yt: number[] = [];
  for (let v = Y_DOMAIN[0]; v <= Y_DOMAIN[1]; v += 10) yt.push(v);

  // Each line is labelled where it ends (its highest thinking level shown).
  const ends = series.map((s) => {
    const last = s.points[s.points.length - 1];
    return { id: s.model.id, y: y(last.score), px: x(last.tasks) };
  });
  const labelY = spreadLabels(ends, fs + (narrow ? 5 : 7), M.top + 4, H - M.bottom);
  const plotRight = width - M.right;
  // Leave the label column clear and keep 16px between the card and the selected dot.
  const tipSpace = 264 + 16;
  const tipBelow = narrow || plotRight < 68 + 2 * tipSpace;

  const dots = series.flatMap((s) => s.points.map((p, i) => ({ s, i, x: x(p.tasks), y: y(p.score) })));
  const hover = picked && dots.find((d) => d.s === picked.s && d.i === picked.i);
  const radius = narrow ? 3.4 : 4;
  const matches = hover ? overlapping(dots, hover, radius) : [];
  const trace = traced && series.includes(traced) ? traced : null;
  const point = hover?.s.points[hover.i];
  const active = (s: Series) => hover ? matches.some((d) => d.s === s) : trace ? trace === s : highlight === s.model.id;
  // The Pareto line, like Slopalytics': a dashed line through the frontier dots, the other models dimmed.
  // Hovering, pinning or tracing a model takes over from the dimming while it lasts.
  const front = pareto ? paretoFront(series) : [];
  const onFront = new Set(front.map((f) => f.seriesId));
  const frontDim = front.length > 0 && !(hover || highlight || trace);
  const frontNames = series.filter((s) => onFront.has(s.model.id)).map((s) => s.model.name);
  function inspect(event: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>, pin = false) {
    if (pinned && hover && !pin) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const label = px >= plotRight + 6 && series.find(s => Math.abs(labelY[s.model.id] - py) <= (narrow ? 8 : 10));
    const hit = label ? null : nearest(dots, px, py, pin ? 18 : 14);
    const line = (event.target as Element).closest('[data-model]')?.getAttribute('data-model');
    setTraced(label || series.find(s => s.model.id === line) || null);
    setHover(hit);
    setPinned(pin && !!hit);
  }

  return (
    <div className="u-chart" ref={wrapRef}>
      <svg
        onPointerMove={(e) => { if (e.pointerType === 'mouse') inspect(e); }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse' && !(pinned && hover)) clear(); }}
        onClick={(e) => inspect(e, true)}
        width={width}
        height={H}
        viewBox={`0 0 ${width} ${H}`}
        role="img"
        aria-label={`Intelligence Index against tasks per ${per(sel.window)} for ${series.length} models on the $${sel.tier} plans. The table below lists every point.${front.length ? ` Pareto line shown: ${frontNames.join(', ')}.` : ''}`}
      >
        <g className="u-grid">
          {yt.map((v) => (
            <g key={`y${v}`}>
              <line x1={M.left} x2={plotRight} y1={y(v)} y2={y(v)} />
              <text x={M.left - 8} y={y(v)} dy="0.32em" textAnchor="end" fontSize={fs}>
                {v}
              </text>
            </g>
          ))}
          {xt.map((v) => (
            <g key={`x${v}`}>
              <line className="u-vgrid" x1={x(v)} x2={x(v)} y1={H - M.bottom} y2={H - M.bottom + 4} />
              <text x={x(v)} y={H - M.bottom + 18} textAnchor="middle" fontSize={fs}>
                {fmtTasks(v)}
              </text>
            </g>
          ))}
        </g>
        <text className="u-axis-title" x={M.left} y={arrowY} fontSize={fs}>
          ← more
        </text>
        <text className="u-axis-title" x={(M.left + plotRight) / 2} y={H - 8} textAnchor="middle" fontSize={fs}>
          Tasks per {per(sel.window)} on the plan
        </text>
        <text className="u-axis-title" x={plotRight} y={arrowY} textAnchor="end" fontSize={fs}>
          fewer →
        </text>

        {series.map((s) => {
          const col = `var(--${s.model.company})`;
          const end = ends.find((e) => e.id === s.model.id)!;
          const ly = labelY[s.model.id];
          const path = s.points.map((p) => `${x(p.tasks)},${y(p.score)}`).join(' ');
          const dim = (hover || highlight || trace) && !active(s);
          const fade = frontDim ? (onFront.has(s.model.id) ? ' is-front' : ' is-off-front') : '';
          return (
            <g key={s.model.id} data-model={s.model.id} className={`u-series${dim ? ' is-dim' : ''}${fade}`} style={{ color: col }}>
              <polyline fill="none" stroke="var(--bg)" strokeWidth={4.2} strokeLinejoin="round" points={path} />
              <polyline fill="none" stroke="currentColor" strokeWidth={active(s) ? 2.7 : 1.95} strokeLinejoin="round" strokeLinecap="round" points={path} />
              <polyline className="u-leader" fill="none" stroke="currentColor" points={`${end.px + 6},${end.y} ${plotRight + 4},${ly} ${plotRight + 8},${ly}`} />
              <text x={plotRight + 11} y={ly} dy="0.32em" fontSize={fs} fill="currentColor" className={active(s) ? 'u-label is-active' : 'u-label'}>
                {narrow ? shortName(s.model.name) : s.model.name.replace(/^(Claude|Gemini 4) /, '')}
              </text>
              {s.points.map((p, i) => (
                <g key={p.effort}>
                  <circle cx={x(p.tasks)} cy={y(p.score)} className="u-hit" r={matches.some((d) => d.s === s && d.i === i) ? 6 : radius} fill="currentColor" stroke="var(--bg)" strokeWidth={1.5} />
                </g>
              ))}
            </g>
          );
        })}
        {front.length > 0 && (
          <g className="u-front" aria-hidden="true">
            <path className="u-pareto" d={front.map((f, i) => `${i ? 'L' : 'M'}${x(f.tasks)} ${y(f.score)}`).join('')} />
            {front.map((f) => {
              const s = series.find((t) => t.model.id === f.seriesId)!;
              return <circle key={`${f.seriesId}-${f.effort}`} cx={x(f.tasks)} cy={y(f.score)} r={narrow ? 5 : 6}
                fill={`var(--${s.model.company})`} stroke="var(--ink)" strokeWidth={1.8} />;
            })}
          </g>
        )}
        {hover && point && (
          <g className="u-guides" style={{ color: `var(--${hover.s.model.company})` }} aria-hidden="true">
            <path d={`M${M.left} ${hover.y}H${plotRight} M${hover.x} ${M.top}V${H - M.bottom}`} />
            <text x={M.left + 5} y={hover.y - 7} fontSize={fs}>{point.score}</text>
            <text x={hover.x + (hover.x > plotRight - 48 ? -6 : 6)} y={H - M.bottom - 7}
              textAnchor={hover.x > plotRight - 48 ? 'end' : 'start'} fontSize={fs}>
              {fmtTasks(point.tasks)}
            </text>
            <circle cx={hover.x} cy={hover.y} r={narrow ? 5 : 6.5} fill="currentColor" stroke="var(--bg)" strokeWidth={1.5} />
          </g>
        )}
      </svg>
      {hover && <Tip matches={matches} sel={sel} below={tipBelow} pinned={pinned} close={clear}
        flip={hover.x > plotRight - tipSpace} />}
      {!series.length && <p className="u-empty">{empty ?? 'No matching models. Try another thinking level or reset the filters.'}</p>}
    </div>
  );
}

function Tip({ matches, sel, below, pinned, close, flip, at }: {
  matches: Hover[]; sel: Selection; below: boolean; pinned: boolean; close: () => void; flip: boolean;
  at?: React.CSSProperties; // the bar chart places the card itself
}) {
  return (
    <div className={`u-tip${matches.length > 1 ? ' is-group' : ''}${below ? ' is-below' : ''}${flip ? ' is-left' : ''}`} role="status" style={at}>
      {pinned && <button type="button" className="u-close" aria-label="Close details" onClick={close}><X size={15} /></button>}
      {matches.map(({ s, i }) => {
        const point = s.points[i];
        return (
          <div key={s.model.id + i}>
            <strong style={{ color: `var(--${s.model.company})` }}>{s.model.name} · {EFFORT_LABEL[point.effort]}</strong>
            <span className="u-muted">{s.plan.name}</span>
            <dl>
              <dt>Tasks{matches.length > 1 ? '/' : ' per '}{per(sel.window)}</dt><dd>{fmtTasks(point.tasks)}</dd>
              <dt>{matches.length > 1 ? 'Index' : 'Intelligence Index'}</dt><dd>{point.score}</dd>
              <dt>{matches.length > 1 ? 'API $/task' : 'API cost per task'}</dt><dd>{taskCost(s, point.effort)}</dd>
            </dl>
            {point.lo !== point.hi && (
              <span className="u-tip-range">
                <span>{fmtTasks(point.lo)}–{fmtTasks(point.hi)}</span> · {rangeText(s.plan, sel.window, s.model)}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The same view as bars on a linear axis: a group per model, fewest tasks first, one bar per
 * thinking level fading as thinking goes up. Phones get a row of horizontal bars per model.
 */
const MIN_SLOT = 11; // px per bar: room for a rotated value label and a level initial

function BarChart({ series, sel, highlight, rows, fixedWidth, fixedHeight }: {
  series: Series[]; sel: Selection; highlight: string | null; rows: boolean; fixedWidth?: number; fixedHeight?: number;
}) {
  const [wrapRef, measured] = useWidth<HTMLDivElement>(760);
  const width = fixedWidth ?? measured;
  const [picked, setHover] = useState<Hover | null>(null);
  const [cursor, setCursor] = useState(0); // the bar Tab returns to
  const [pinned, setPinned] = useState(false);
  const clear = () => { setHover(null); setPinned(false); };
  const quiet = useRef(false); // focus coming back from the card should not reopen it
  // Closing a pinned card hands focus back to its bar if focus was inside the chart.
  const closeTip = useCallback(() => {
    const from = wrapRef.current?.querySelector<HTMLElement | SVGGElement>('.u-row-btn[aria-expanded="true"], [data-bar][aria-pressed="true"]');
    const inside = wrapRef.current?.contains(document.activeElement);
    setHover(null);
    setPinned(false);
    if (from && inside) {
      quiet.current = from.hasAttribute('data-bar');
      from.focus();
    }
  }, [wrapRef]);
  useEffect(clear, [series]);
  useEffect(() => {
    if (!pinned) return;
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') closeTip(); };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [pinned, closeTip]);
  const groups = barOrder(series);
  const { ticks, broken } = barAxis(series);
  const max = ticks[ticks.length - 1];
  const fade = (e: Effort) => barFade(sel.efforts, e);
  const svgRef = useRef<SVGSVGElement>(null);
  if (!series.length) return <div ref={wrapRef} />;

  const B = groups.reduce((n, s) => n + s.points.length, 0);
  const G = groups.length;
  const fs = width < 680 ? 11 : 13;
  const M = { left: fs * 3.4, right: 4, top: 0, bottom: 0 };
  const W = width - M.left - M.right;
  // Bar slots at most 56px wide; what is left spreads the groups apart. Tight fits close the gaps first.
  const roomy = Math.min(56, W / (B + 1.4 * G));
  const slot = roomy >= MIN_SLOT ? roomy : W / (B + 0.6 * G);
  const isPicked = (s: Series, i: number) => !!picked && picked.s === s && picked.i === i;

  // Columns thinner than a label (every level on a narrow screen) read better as rows; the PNG always gets columns.
  if (!fixedWidth && (rows || slot < MIN_SLOT)) {
    return (
      <div className="u-chart u-rows" ref={wrapRef}>
        {groups.map((s) => {
          const tasks = s.points.map((p) => p.tasks);
          return (
            <div key={s.model.id} className={`u-row-group${highlight && highlight !== s.model.id ? ' is-dim' : ''}`}
              style={{ color: `var(--${s.model.company})` }}>
              <div className="u-row-head">
                <span className="u-row-name">{s.model.name}</span>
                {tasks.length > 1 && <span className="u-row-span">{fmtTasks(Math.min(...tasks))} – {fmtTasks(Math.max(...tasks))}</span>}
              </div>
              <ul role="list">
                {s.points.map((p, i) => (
                  <li key={p.effort} className={p.tasks > max ? 'is-broken' : undefined}>
                    <button type="button" className="u-row-btn" aria-expanded={isPicked(s, i)}
                      onClick={() => { if (isPicked(s, i)) clear(); else { setHover({ s, i, x: 0, y: 0 }); setPinned(true); } }}>
                      <span className="u-row-level" aria-hidden="true" title={EFFORT_LABEL[p.effort]}>{EFFORT_SHORT[p.effort]}</span>
                      <span className="u-row-track" aria-hidden="true">
                        <span className="u-row-bar" style={{ '--w': Math.min(p.tasks, max) / max, opacity: fade(p.effort) } as React.CSSProperties} />
                        <span className="u-row-val">{fmtTasks(p.tasks)}</span>
                      </span>
                      <span className="u-sr">{barLabel(s, i, sel.window)}</span>
                    </button>
                    {isPicked(s, i) && <Tip matches={[picked!]} sel={sel} below pinned close={closeTip} flip={false} />}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
        {broken && <p className="u-note u-bars-cut">Bars cut by a slash run off the scale; their labels give the full count.</p>}
      </div>
    );
  }

  const gap = (W - B * slot) / G;
  const bw = Math.max(1, slot - Math.max(1, Math.min(4, slot * 0.14)));
  const vfs = Math.min(fs - 1, Math.max(9, slot * 0.85));
  const upright = bw >= vfs * 2.5; // value labels fit across the bar
  M.top = upright ? vfs + 10 : vfs * 2.7 + 8;
  const nameFs = fs;
  const starts: number[] = [];
  let at = M.left + gap / 2;
  for (const s of groups) { starts.push(at); at += s.points.length * slot + gap; }
  const centre = (g: number) => starts[g] + (groups[g].points.length * slot) / 2;
  // Names that would run into the next group's go on a second line, every other group.
  const nameW = (s: Series) => shortName(s.model.name).length * nameFs * 0.56;
  const stagger = groups.some((s, g) => g > 0 && (nameW(s) + nameW(groups[g - 1])) / 2 + 8 > centre(g) - centre(g - 1));
  M.bottom = 18 + nameFs + 10 + (stagger ? nameFs + 4 : 0);
  const H = fixedHeight ?? M.top + (width < 680 ? 300 : 380) + M.bottom;
  const base = H - M.bottom;
  const y = (v: number) => base - (Math.min(v, max) / max) * (base - M.top);
  const bars = groups.flatMap((s, g) => s.points.map((p, i) => ({ s, i, x: starts[g] + i * slot + (slot - bw) / 2, y: y(p.tasks) })));
  const hover = picked && bars.find((b) => b.s === picked.s && b.i === picked.i);
  const tipLeft = hover && (hover.x + bw + 12 + 264 <= width ? hover.x + bw + 12 : Math.max(0, hover.x - 12 - 264));

  function inspect(event: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>, pin = false) {
    if (pinned && hover && !pin) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const hit = py <= base + 18 ? bars.find((b) => px >= b.x - (slot - bw) / 2 && px < b.x - (slot - bw) / 2 + slot) : undefined;
    setHover(hit ?? null);
    setPinned(pin && !!hit);
  }

  // One tab stop for the chart; arrow keys move between bars, Enter or Space pins the card.
  const current = hover ? bars.indexOf(hover) : Math.min(cursor, bars.length - 1);
  function onKey(event: React.KeyboardEvent<SVGGElement>, n: number) {
    const to = { ArrowRight: n + 1, ArrowDown: n + 1, ArrowLeft: n - 1, ArrowUp: n - 1, Home: 0, End: bars.length - 1 }[event.key];
    if (to !== undefined) {
      event.preventDefault();
      const next = Math.max(0, Math.min(bars.length - 1, to));
      setHover(bars[next]);
      setPinned(false);
      svgRef.current?.querySelectorAll<SVGGElement>('[data-bar]')[next]?.focus();
    } else if (event.key === 'Escape') {
      clear();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setHover(bars[n]);
      setPinned(!(pinned && hover === bars[n]));
    }
  }

  return (
    <div className="u-chart" ref={wrapRef}>
      <svg
        ref={svgRef}
        className="u-bars-svg"
        onPointerMove={(e) => { if (e.pointerType === 'mouse') inspect(e); }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse' && !(pinned && hover)) clear(); }}
        onClick={(e) => inspect(e, true)}
        width={width}
        height={H}
        viewBox={`0 0 ${width} ${H}`}
        role="group"
        aria-label={`Tasks per ${per(sel.window)} for ${G} ${G === 1 ? 'model' : 'models'} on the $${sel.tier} plans, fewest first. The table below lists every point.`}
      >
        <g className="u-grid" aria-hidden="true">
          {ticks.map((v) => (
            <g key={v}>
              <line x1={M.left} x2={width - M.right} y1={y(v)} y2={y(v)} />
              <text x={M.left - 8} y={y(v)} dy="0.32em" textAnchor="end" fontSize={fs}>{fmtTasks(v)}</text>
            </g>
          ))}
        </g>
        {hover && <rect className="u-bar-band" x={hover.x - (slot - bw) / 2} width={slot} y={M.top - 4} height={base - M.top + 4} aria-hidden="true" />}
        {groups.map((s, g) => {
          const dim = (hover ? hover.s !== s : highlight && highlight !== s.model.id);
          return (
            <g key={s.model.id} className={`u-bar-group${dim ? ' is-dim' : ''}`} style={{ color: `var(--${s.model.company})` }}>
              {s.points.map((p, i) => {
                const b = bars.find((d) => d.s === s && d.i === i)!;
                const cut = p.tasks > max;
                const cx = b.x + bw / 2;
                const n = bars.indexOf(b);
                return (
                  <g key={p.effort} data-bar="" role="button" aria-label={barLabel(s, i, sel.window)} aria-pressed={pinned && hover === b}
                    tabIndex={n === current ? 0 : -1} onKeyDown={(e) => onKey(e, n)}
                    onFocus={() => {
                      setCursor(n);
                      if (quiet.current) quiet.current = false;
                      else if (hover !== b) { setHover(b); setPinned(false); }
                    }}
                    onBlur={(e) => { if (!pinned && !svgRef.current?.contains(e.relatedTarget as Node)) clear(); }}>
                    <rect x={b.x} y={cut ? M.top - 6 : b.y} width={bw} height={Math.max(cut ? base - M.top + 6 : base - b.y, 1)}
                      rx={Math.min(3, bw / 4)} fill="currentColor" fillOpacity={fade(p.effort)} />
                    {cut && <path className="u-bar-cut" d={`M${b.x - 2} ${M.top + 22}l${bw + 4} -7v6l${-bw - 4} 7z`} />}
                    <text className="u-bar-val" aria-hidden="true" fontSize={vfs}
                      {...(upright
                        ? { x: cx, y: (cut ? M.top - 6 : b.y) - 5, textAnchor: 'middle' }
                        : { x: cx, y: (cut ? M.top - 6 : b.y) - 4, textAnchor: 'start', dy: '0.32em', transform: `rotate(-90 ${cx} ${(cut ? M.top - 6 : b.y) - 4})` })}>
                      {fmtTasks(p.tasks)}
                    </text>
                    <text className="u-bar-level" aria-hidden="true" x={cx} y={base + 14} textAnchor="middle" fontSize={Math.min(fs - 2, slot * 0.8)}>
                      {EFFORT_SHORT[p.effort]}
                    </text>
                  </g>
                );
              })}
              <text className="u-bar-name" aria-hidden="true" x={centre(g)} textAnchor="middle" fontSize={nameFs}
                y={base + 18 + nameFs + 2 + (stagger && g % 2 ? nameFs + 4 : 0)}>
                {shortName(s.model.name)}
              </text>
            </g>
          );
        })}
        <line className="u-bar-base" x1={M.left} x2={width - M.right} y1={base} y2={base} aria-hidden="true" />
      </svg>
      {hover && <Tip matches={[hover]} sel={sel} below={false} pinned={pinned} close={closeTip} flip={false}
        at={{ top: M.top, left: tipLeft ?? 0, right: 'auto', bottom: 'auto' }} />}
      {broken && <p className="u-note u-bars-cut">Bars cut by a slash run off the scale; their labels give the full count.</p>}
    </div>
  );
}

// The PNG card's chart is drawn offscreen at this size, the plot area's shape, so it fills the card.
const PNG_WIDTH = 1104;
const PNG_HEIGHT = Math.round((PNG_WIDTH * PLOT.height) / PLOT.width);

/** Renders `chart` offscreen at PNG_WIDTH, turns it into the card and saves or shares it. */
async function downloadChart(chart: React.ReactElement, text: CardText, name: string, share: boolean) {
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = `position:fixed;left:-20000px;top:0;width:${PNG_WIDTH}px;pointer-events:none`;
  document.body.append(host);
  const root = createRoot(host);
  try {
    flushSync(() => root.render(chart));
    const svg = host.querySelector('svg');
    if (!svg) throw new Error('No chart to draw');
    await saveOrShare(await chartPng(svg, text), name, share);
  } finally {
    root.unmount();
    host.remove();
  }
}

function PngButton({ make }: { make: () => Promise<void> }) {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  // aria-disabled, not disabled, so a keyboard user keeps focus on the button while it works.
  const busy = useRef(false);
  const run = async () => {
    if (busy.current) return;
    busy.current = true;
    setState('busy');
    try {
      await make();
      setState('idle');
    } catch {
      setState('failed');
    } finally {
      busy.current = false;
    }
  };
  return (
    <button type="button" className="u-png" aria-disabled={state === 'busy'} onClick={run}
      onPointerEnter={warmFonts} onFocus={warmFonts} onTouchStart={warmFonts}>
      <DownloadSimple size={15} aria-hidden="true" />
      {state === 'busy' ? 'Making PNG…' : state === 'failed' ? 'PNG failed, try again' : 'Download PNG'}
    </button>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className="u-chip" aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

function PointsTable({ series, sel }: { series: Series[]; sel: Selection }) {
  return (
    <details className="u-points">
      <summary>Every point in this view</summary>
      <div className="u-table-wrap">
        <table className="u-table">
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">Thinking</th>
              <th scope="col">Intelligence Index</th>
              <th scope="col">API cost / task</th>
              <th scope="col">Tasks per {per(sel.window)}</th>
              <th scope="col">Plan</th>
            </tr>
          </thead>
          <tbody>
            {series.flatMap((s) =>
              s.points.map((p) => (
                <tr key={`${s.model.id}-${p.effort}`}>
                  <th scope="row">{s.model.name}</th>
                  <td data-label="Thinking">{EFFORT_LABEL[p.effort]}</td>
                  <td data-label="Intelligence Index">{p.score}</td>
                  <td data-label="API cost / task">{taskCost(s, p.effort)}</td>
                  <td data-label={`Tasks per ${per(sel.window)}`}>
                    {fmtTasks(p.tasks)}
                    {p.lo !== p.hi && <span className="u-muted"> ({fmtTasks(p.lo)}–{fmtTasks(p.hi)})</span>}
                  </td>
                  <td data-label="Plan">{s.plan.name}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default function UsagePage() {
  const mobile = useMedia('(max-width: 979px)');
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!mobile) dialog.current?.close(); }, [mobile]);
  const [tier, setTier] = useState(data.tiers.includes(DEFAULT_TIER) ? DEFAULT_TIER : data.tiers[0]);
  const [win, setWin] = useState<WindowId>('weekly');
  const [efforts, setEfforts] = useState<Effort[]>(DEFAULT_EFFORTS);
  const [off, setOff] = useState<string[]>(DEFAULT_OFF);
  const sel: Selection = { tier, window: win, efforts, off };
  const { series, rows } = useMemo(() => view(data, { tier, window: win, efforts, off }), [tier, win, efforts, off]);
  const [highlight, setHighlight] = useState<string | null>(null);
  // Off until ticked, as on Slopalytics (Russell, 2026-12-12).
  const [pareto, setPareto] = useState(false);
  const reset = () => { setEfforts(DEFAULT_EFFORTS); setOff(DEFAULT_OFF); setPareto(false); };
  const filtered = pareto || off.length !== DEFAULT_OFF.length || DEFAULT_OFF.some((m) => !off.includes(m)) || efforts.length !== DEFAULT_EFFORTS.length ||
    DEFAULT_EFFORTS.some((e) => !efforts.includes(e));
  // The card looks like the chart on the page: axis label, the plans, the chart, one small source line.
  const card = (kind: ChartKind): CardText => ({
    yLabel: kind === 'dots' ? 'Intelligence Index ↑' : `Tasks per ${per(win)} on the plan ↑`,
    legend: plansAt(data, tier).filter((p) => p.windows[win]).map((p) => ({ label: p.name, color: `--${p.company}` })),
  });
  const savePng = (kind: ChartKind) => downloadChart(
    kind === 'dots'
      ? <Chart series={series} sel={sel} highlight={null} fixedWidth={PNG_WIDTH} fixedHeight={PNG_HEIGHT} pareto={pareto} />
      : <BarChart series={series} sel={sel} highlight={null} rows={false} fixedWidth={PNG_WIDTH} fixedHeight={PNG_HEIGHT} />,
    card(kind), fileName(tier, win === 'weekly' ? 'weekly' : '5-hour', kind), mobile);
  const noWindow = win === 'session' ? plansAt(data, tier).filter((p: Plan) => !p.windows.session).map((p: Plan) => p.name) : [];

  const flipEffort = (e: Effort) =>
    setEfforts((cur) => (cur.includes(e) ? (cur.length > 1 ? cur.filter((x) => x !== e) : cur) : ALL_EFFORTS.filter((x) => x === e || cur.includes(x))));
  const flipModel = (id: string) => setOff((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const filters = (
    <aside className="u-side" aria-label="Chart options">
      <div className="u-side-in">
      <button type="button" className="u-reset" onClick={reset} hidden={!filtered}>
        <ArrowCounterClockwise aria-hidden="true" size={14} /> Reset filters
      </button>
      <fieldset>
        <legend>Thinking</legend>
        <div className="u-efforts">
          {ALL_EFFORTS.map((e) => (
            <button
              key={e}
              type="button"
              title={EFFORT_LABEL[e]}
              aria-pressed={efforts.includes(e)}
              disabled={efforts.length === 1 && efforts[0] === e}
              onClick={() => flipEffort(e)}
            >
              {e === 'persistent' ? 'persist' : e}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Models</legend>
        {data.companies.map((c) => {
          const plan = plansAt(data, tier).find((p) => p.company === c.id);
          if (!plan?.windows[win]) return null;
          return (
            <div key={c.id} className="u-company">
              <div className="u-company-name">{plan.name}</div>
              <ul>
                {rows
                  .filter((r) => r.model.company === c.id)
                  .map((r) => (
                    <li key={r.model.id}>
                      <button
                        type="button"
                        className={`u-model is-${r.state}`}
                        aria-pressed={r.state === 'on'}
                        disabled={r.state === 'absent'}
                        onPointerEnter={(e) => { if (e.pointerType === 'mouse' && r.state === 'on') setHighlight(r.model.id); }}
                        onPointerLeave={() => setHighlight(null)}
                        onFocus={() => { if (r.state === 'on') setHighlight(r.model.id); }}
                        onBlur={() => setHighlight(null)}
                        onClick={() => { setHighlight(null); flipModel(r.model.id); }}
                        style={{ color: `var(--${r.model.company})` }}
                      >
                        <span className="u-swatch" aria-hidden="true">{r.state === 'on' && <Check size={12} weight="bold" />}</span>
                        <span className="u-model-name">{r.model.name}</span>
                        {r.reason && <span className="u-reason">{r.reason}</span>}
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          );
        })}
      </fieldset>
      </div>
    </aside>
  );

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <UsageHeader crumb="/ AI plan usage" />

      <main className="u-main" id="main">
        <div className="u-head">
          <div>
            <h1>How far each AI plan goes</h1>
            <p className="u-lede">Each dot shows one model at one thinking level. A task is an average question on the Artificial Analysis Intelligence Index.</p>
          </div>
          <div className="u-switches">
            <fieldset>
              <legend>Monthly plan</legend>
              <div className="u-chips">
                {data.tiers.map((t) => (
                  <Toggle key={t} on={tier === t} onClick={() => setTier(t)}>${t}</Toggle>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Usage limit</legend>
              <div className="u-chips">
                {data.windows.map((w) => (
                  <Toggle key={w.id} on={win === w.id} onClick={() => setWin(w.id)}>
                    {w.id === 'weekly' ? 'Weekly' : '5-hour'}
                  </Toggle>
                ))}
              </div>
            </fieldset>
          </div>
        </div>

        <div className="u-layout">
          <div className="u-figure">
            {mobile && (
              <button className="u-options" type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
                <SlidersHorizontal size={17} aria-hidden="true" />
                {series.length} {series.length === 1 ? 'model' : 'models'} · {efforts.length} thinking {efforts.length === 1 ? 'level' : 'levels'}
              </button>
            )}
            <div className="u-chart-head">
              <div className="u-ylabel">Intelligence Index ↑</div>
              {series.length > 0 && (
                <label className="u-pareto-toggle">
                  <input type="checkbox" checked={pareto} onChange={(e) => setPareto(e.target.checked)} />
                  Pareto line
                </label>
              )}
              <div className="u-key">
                {plansAt(data, tier).filter(p => p.windows[win]).map(p => (
                  <span key={p.id} style={{ '--marker': `var(--${p.company})` } as React.CSSProperties}>{p.name}</span>
                ))}
              </div>
              {series.length > 0 && <PngButton make={() => savePng('dots')} />}
            </div>
            {noWindow.length > 0 && <p className="u-note">{noWindow.join(' and ')} {noWindow.length === 1 ? 'has' : 'have'} no 5-hour limit.</p>}
            <Chart series={series} sel={sel} highlight={highlight} pareto={pareto}
              empty={plansAt(data, tier).some((p) => p.windows[win]) ? undefined : `No $${tier} plan has a 5-hour limit. Switch to Weekly.`} />
            {series.some((s) => s.model.id === 'gpt-6-3-astra') && (
              <p className="u-adjustment">
                <a href={source(astra.source)?.url}>Astra 6.3 gets about {astra.factor}× the included usage of 6.2</a> at Standard speed.
              </p>
            )}
            {series.length > 0 && (
              <section className="u-bars" aria-labelledby="bars-h">
                <div className="u-chart-head">
                  <h2 id="bars-h" className="u-ylabel">Tasks per {per(win)} on the plan{mobile ? '' : ' ↑'}</h2>
                  <p className="u-key">One bar per thinking level, fading as thinking goes up</p>
                  <PngButton make={() => savePng('bars')} />
                </div>
                <BarChart series={series} sel={sel} highlight={highlight} rows={mobile} />
              </section>
            )}
            <p className="u-foot">
              Scores and costs from <a href={AA_URL}>Artificial Analysis</a> · Dots: log scale on the task axis · Bars: linear · <a href="/usage/methodology/">Methodology →</a>
            </p>
          </div>

          {mobile ? (
            <dialog className="u-drawer" ref={dialog} aria-label="Filter chart">
              {filters}
              <button type="button" className="u-done" onClick={() => dialog.current?.close()}>
                Show chart · {series.length} {series.length === 1 ? 'model' : 'models'}
              </button>
            </dialog>
          ) : filters}

        </div>
        <div className="u-below">
          <PointsTable series={series} sel={sel} />
        </div>

      </main>
    </>
  );
}
