import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { GoogleLogo, OpenAiLogo, ChartLineUp, X, SlidersHorizontal, ArrowCounterClockwise, DownloadSimple } from '@phosphor-icons/react';
import { useMedia } from '../components/hooks';
import { data } from './common';
import { UsageHeader } from './UsageHeader';
import { PLOT, chartPng, fileName, saveOrShare, warmFonts, type CardText, type ChartKind } from './png';
import {
  EFFORT_LABEL, EFFORT_SHORT, barAxis, barFade, barOrder, effortsIn, fmtTasks, fmtCost, taskTicks, nearest, overlapping, paretoFront, rangeText, plansAt, spreadLabels, view,
  tipPosition, xDomain, xScale, yDomain, yScale,
  type Effort, type Model, type Selection, type Series, type WindowId,
} from './chart';

const AA_URL = 'https://artificialanalysis.ai/';
const ALL_EFFORTS = effortsIn(data);
// The view the page opens on and Reset returns to (Russell's pick, 2026-12-12).
const DEFAULT_TIER = 100;
const DEFAULT_EFFORTS: Effort[] = ALL_EFFORTS.filter((e) => e !== 'none' && e !== 'max' && e !== 'persistent');
const DEFAULT_OFF: string[] = ['claude-sonnet-5-5', 'gpt-6-2-astra', 'gemini-4-carbon', 'gemini-4-argon'];
const Y_DOMAIN = yDomain(data);
function taskCost(s: Series, effort: Effort) {
  const cost = s.model.efforts.find(e => e.effort === effort)!.costPerTask;
  const label = fmtCost(cost);
  return cost < 0.1 ? <data value={cost} title={`$${cost}`}>{label}</data> : label;
}

// Keep the same shade for a model in the plot, model list, tooltips and bars.
const modelColor = (model: Model) => `var(--${model.id}, var(--${model.company}))`;

function ProviderMark({ company }: { company: string }) {
  if (company === 'google') return <GoogleLogo size={16} weight="bold" aria-hidden="true" />;
  if (company === 'openai') return <OpenAiLogo size={16} aria-hidden="true" />;
  return (
    <svg width="16" height="16" viewBox="-1.5 -1.5 19 19" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M0 13.5 4.4 2.5H7l4.4 11H8.7l-.88-2.35H3.57l-.88 2.35zm4.4-4.6H7L5.7 5.42zM8.8 2.5h2.7L16 13.5h-2.7z" />
    </svg>
  );
}

const per = (w: WindowId) => (w === 'weekly' ? 'week' : '5 hours');
// Keep every model version, even when the provider is already shown by its mark.
const shortName = (name: string) =>
  name.replace(/^Claude /, '').replace(/^(?:GPT-|Gemini )([\d.]+) (.+)$/, '$2 $1');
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
function Chart({ series, sel, highlight, fixedWidth, fixedHeight, pareto = false }: {
  series: Series[]; sel: Selection; highlight: string | null; fixedWidth?: number; fixedHeight?: number; pareto?: boolean;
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
  const narrow = width < 600;
  const [viewport, setViewport] = useState(840);
  useEffect(() => {
    if (fixedHeight) return;
    const resize = () => setViewport(window.innerHeight);
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [fixedHeight]);
  const H = fixedHeight ?? (narrow ? Math.min(420, Math.max(306, width)) : Math.min(850, Math.max(440, viewport - 236)));
  const M = { left: narrow ? 25 : 44, right: narrow ? 16 : 152, top: 14, bottom: 56 };
  const xd = xDomain(series);
  const x = xScale(xd, [M.left, width - M.right]);
  const y = yScale(Y_DOMAIN, [H - M.bottom, M.top]);
  const fs = narrow ? 11.5 : 13;
  // Labels like "30k" are about 2.6 font sizes wide; keep a gap between neighbours.
  const xt = taskTicks(xd, x, fs * (narrow ? 3.1 : 3.4));
  const yt: number[] = [];
  for (let v = Y_DOMAIN[0]; v <= Y_DOMAIN[1]; v += 20) yt.push(v);

  // Each line is labelled where it ends (its highest thinking level shown).
  const ends = series.map((s) => {
    const last = s.points[s.points.length - 1];
    return { id: s.model.id, y: y(last.score), px: x(last.tasks) };
  });
  const labelY = spreadLabels(ends, fs + 7, M.top + 4, H - M.bottom);
  const plotRight = width - M.right;

  const dots = series.flatMap((s) => s.points.map((p, i) => ({ s, i, x: x(p.tasks), y: y(p.score) })));
  const hover = picked && dots.find((d) => d.s === picked.s && d.i === picked.i);
  const radius = narrow ? 3.8 : 4.6;
  const matches = hover ? overlapping(dots, hover, radius) : [];
  const tipAt = hover && matches.length <= 2
    ? tipPosition(dots, hover, plotRight, H - 80, matches.length > 1 ? 270 : 180)
    : undefined;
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
    const label = !narrow && px >= plotRight + 6 && series.find(s => Math.abs(labelY[s.model.id] - py) <= 10);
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
              <line className={v === 0 ? 'u-baseline' : undefined} x1={M.left} x2={plotRight} y1={y(v)} y2={y(v)} />
              <text x={M.left - 8} y={y(v)} dy="0.32em" textAnchor="end" fontSize={fs}>
                {v}
              </text>
            </g>
          ))}
          {xt.map((v) => (
            <g key={`x${v}`}>
              <line className="u-vgrid" x1={x(v)} x2={x(v)} y1={H - M.bottom} y2={H - M.bottom + 4} />
              <text x={x(v)} y={H - M.bottom + 18} fontSize={fs}
                dx={x(v) - M.left < fs * 1.4 ? -3 : 0}
                textAnchor={x(v) - M.left < fs * 1.4 ? 'start' : plotRight - x(v) < fs * 1.4 ? 'end' : 'middle'}>
                {fmtTasks(v)}
              </text>
            </g>
          ))}
        </g>
        <text className="u-axis-title" x={narrow ? width / 2 : (M.left + plotRight) / 2} y={H - 11} textAnchor="middle" fontSize={fs}>
          ← More tasks per {per(sel.window)} (log scale)
        </text>

        {series.map((s) => {
          const col = modelColor(s.model);
          const end = ends.find((e) => e.id === s.model.id)!;
          const ly = labelY[s.model.id];
          const path = s.points.map((p) => `${x(p.tasks)},${y(p.score)}`).join(' ');
          const dim = (hover || highlight || trace) && !active(s);
          const fade = frontDim ? (onFront.has(s.model.id) ? ' is-front' : ' is-off-front') : '';
          return (
            <g key={s.model.id} data-model={s.model.id} className={`u-series${dim ? ' is-dim' : ''}${fade}`} style={{ color: col }}>
              <polyline fill="none" stroke="var(--bg)" strokeWidth={4.2} strokeLinejoin="round" points={path} />
              <polyline fill="none" stroke="currentColor" strokeWidth={active(s) ? 2.7 : 1.95} strokeLinejoin="round" strokeLinecap="round" points={path} />
              {!narrow && (
                <>
                  <polyline className="u-leader" fill="none" stroke="currentColor" points={`${end.px + 6},${end.y} ${plotRight + 4},${ly} ${plotRight + 8},${ly}`} />
                  <g className="u-mark" transform={`translate(${plotRight + 15},${ly - 8})`} color="var(--ink)">
                    <ProviderMark company={s.model.company} />
                  </g>
                  <text x={plotRight + 38} y={ly} dy="0.32em" fontSize={14} fill="currentColor" className={active(s) ? 'u-label is-active' : 'u-label'}>
                    {shortName(s.model.name)}
                  </text>
                </>
              )}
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
                fill={modelColor(s.model)} stroke="var(--ink)" strokeWidth={1.8} />;
            })}
          </g>
        )}
        {hover && point && (
          <g className="u-guides" style={{ color: modelColor(hover.s.model) }} aria-hidden="true">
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
      {hover && <Tip matches={matches} sel={sel} below={!tipAt} pinned={pinned} close={clear}
        at={tipAt} />}
      {narrow && (
        <div className="u-legend" role="group" aria-label="Highlight a model">
          {series.map((s) => (
            <button type="button" key={s.model.id} style={{ color: modelColor(s.model) }}
              aria-pressed={trace === s && !hover}
              className={active(s) ? 'is-active' : frontDim && !onFront.has(s.model.id) ? 'is-off-front' : ''}
              onClick={() => { clear(); setTraced(trace === s && !hover ? null : s); }}>
              <ProviderMark company={s.model.company} />
              <span className="u-label">{shortName(s.model.name)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Tip({ matches, sel, below, pinned, close, at }: {
  matches: Hover[]; sel: Selection; below: boolean; pinned: boolean; close: () => void;
  at?: React.CSSProperties;
}) {
  return (
    <div className={`u-tip${matches.length > 1 ? ' is-group' : ''}${below ? ' is-below' : ''}`} role="status" style={at}>
      {pinned && <button type="button" className="u-close" aria-label="Close details" onClick={close}><X size={16} /></button>}
      {matches.map(({ s, i }) => {
        const point = s.points[i];
        return (
          <div key={s.model.id + i}>
            <strong style={{ color: modelColor(s.model) }}>{shortName(s.model.name)} · {EFFORT_LABEL[point.effort]}</strong>
            <span className="u-muted">{s.plan.name}</span>
            <dl>
              <dt>Tasks{matches.length > 1 ? '/' : ' per '}{per(sel.window)}</dt><dd>{fmtTasks(point.tasks)}</dd>
              <dt>{matches.length > 1 ? 'Index' : 'Intelligence Index'}</dt><dd>{point.score}</dd>
              <dt>{matches.length > 1 ? 'API $/task' : 'API cost per task'}</dt><dd>{taskCost(s, point.effort)}</dd>
            </dl>
            {point.lo !== point.hi && (
              <span className="u-tip-range">
                Estimated range {fmtTasks(point.lo)}–{fmtTasks(point.hi)}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The same view as bars on a log scale: a group per model, fewest tasks first, one bar per
 * thinking level fading as thinking goes up. Phones get a row of horizontal bars per model.
 */
const MIN_SLOT = 13; // px per bar: room for a rotated value label and a level initial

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
  const { ticks, fraction } = barAxis(series);
  const fade = (e: Effort) => barFade(sel.efforts, e);
  const svgRef = useRef<SVGSVGElement>(null);
  if (!series.length) return <div ref={wrapRef} />;

  const B = groups.reduce((n, s) => n + s.points.length, 0);
  const G = groups.length;
  const fs = width < 680 ? 11 : 13;
  const M = { left: fs * 3.8, right: 4, top: 0, bottom: 0 };
  const W = width - M.left - M.right;
  // Tighten the space between groups before rotating the labels.
  const slot = Math.min(56, W / (B + G * 0.4));
  const isPicked = (s: Series, i: number) => !!picked && picked.s === s && picked.i === i;

  // Columns thinner than a label (every level on a narrow screen) read better as rows; the PNG always gets columns.
  if (!fixedWidth && (rows || slot < MIN_SLOT)) {
    return (
      <div className="u-chart u-rows" ref={wrapRef}>
        <div className="u-row-scale" aria-hidden="true">
          <div>
            {ticks.map(v => <span key={v} style={{ left: `${100 * fraction(v)}%` }}>{fmtTasks(v)}</span>)}
          </div>
        </div>
        {groups.map((s) => (
          <div key={s.model.id} className={`u-row-group${highlight && highlight !== s.model.id ? ' is-dim' : ''}`}
            style={{ color: modelColor(s.model) }}>
            <div className="u-row-head">{shortName(s.model.name)}</div>
            <ul role="list">
              {s.points.map((p, i) => (
                <li key={p.effort}>
                  <button type="button" className="u-row-btn" aria-expanded={isPicked(s, i)}
                    onClick={() => { if (isPicked(s, i)) clear(); else { setHover({ s, i, x: 0, y: 0 }); setPinned(true); } }}>
                    <span className="u-row-level" aria-hidden="true">{EFFORT_LABEL[p.effort]}</span>
                    <span className="u-row-track" aria-hidden="true">
                      <span className="u-row-bar" style={{ '--w': fraction(p.tasks), opacity: fade(p.effort) } as React.CSSProperties} />
                      <span className="u-row-val">{fmtTasks(p.tasks)}</span>
                    </span>
                    <span className="u-sr">{barLabel(s, i, sel.window)}</span>
                  </button>
                  {isPicked(s, i) && <Tip matches={[picked!]} sel={sel} below pinned close={closeTip} />}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  const gap = (W - B * slot) / G;
  const bw = Math.max(1, slot - Math.max(1, Math.min(4, slot * 0.14)));
  // Compact values need about two em plus a small gap at an 11px minimum.
  const upright = slot >= 23;
  const vfs = upright ? (slot >= 26 ? 12 : 11) : Math.min(12, slot * 0.7);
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
  const y = (v: number) => base - fraction(v) * (base - M.top);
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
        aria-label={`Tasks per ${per(sel.window)} on a log scale for ${G} ${G === 1 ? 'model' : 'models'} on the $${sel.tier} plans, fewest first. The table below lists every point.`}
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
            <g key={s.model.id} className={`u-bar-group${dim ? ' is-dim' : ''}`} style={{ color: modelColor(s.model) }}>
              {s.points.map((p, i) => {
                const b = bars.find((d) => d.s === s && d.i === i)!;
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
                    <rect x={b.x} y={b.y} width={bw} height={Math.max(base - b.y, 1)}
                      rx={Math.min(3, bw / 4)} fill="currentColor" fillOpacity={fade(p.effort)} />
                    <text className="u-bar-val" aria-hidden="true" fontSize={vfs}
                      {...(upright
                        ? { x: cx, y: b.y - 5, textAnchor: 'middle' }
                        : { x: cx, y: b.y - 4, textAnchor: 'start', dy: '0.32em', transform: `rotate(-90 ${cx} ${b.y - 4})` })}>
                      {fmtTasks(p.tasks)}
                    </text>
                    <text className="u-bar-level" aria-hidden="true" x={cx} y={base + 14} textAnchor="middle" fontSize={Math.min(fs - 2, slot * 0.8)}>
                      {EFFORT_SHORT[p.effort]}
                    </text>
                  </g>
                );
              })}
              {stagger && <line x1={starts[g] + 1} x2={starts[g] + s.points.length * slot - 1}
                y1={base + 18} y2={base + 18} stroke="currentColor" strokeOpacity={0.65} aria-hidden="true" />}
              <text className="u-bar-name" aria-hidden="true" x={centre(g)} textAnchor="middle" fontSize={nameFs}
                y={base + 18 + nameFs + 2 + (stagger && g % 2 ? nameFs + 4 : 0)}>
                {shortName(s.model.name)}
              </text>
            </g>
          );
        })}
        <line className="u-bar-base" x1={M.left} x2={width - M.right} y1={base} y2={base} aria-hidden="true" />
      </svg>
      {hover && <Tip matches={[hover]} sel={sel} below={false} pinned={pinned} close={closeTip}
        at={{ top: M.top, left: tipLeft ?? 0 }} />}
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

function PngButton({ make, chart }: { make: () => Promise<void>; chart: string }) {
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
    <button type="button" className="u-png" title={`Download ${chart} as PNG`}
      aria-label={state === 'idle' ? `Download ${chart} as PNG` : undefined} aria-disabled={state === 'busy'} onClick={run}
      onPointerEnter={warmFonts} onFocus={warmFonts} onTouchStart={warmFonts}>
      <DownloadSimple size={16} aria-hidden="true" />
      {state === 'busy' ? 'Making PNG…' : state === 'failed' ? 'PNG failed, try again' : <span>PNG</span>}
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
  const compact = useMedia('(max-width: 760px)');
  const tasks = `Tasks per ${per(sel.window)}`;
  return (
    <details className="u-points">
      <summary>Every point in this view</summary>
      <div className="u-table-wrap">
        <table className="u-table">
          <thead>
            <tr>
              {!compact && <th scope="col">Model</th>}
              <th scope="col">Thinking</th>
              <th scope="col" aria-label="Intelligence Index">{compact ? 'Index' : 'Intelligence Index'}</th>
              <th scope="col" aria-label="API cost per task">{compact ? 'Cost/task' : 'API cost per task'}</th>
              <th scope="col" aria-label={tasks}>{compact ? (sel.window === 'weekly' ? 'Tasks/wk' : 'Tasks/5h') : tasks}</th>
              <th scope="col">Range</th>
              {!compact && <th scope="col">Plan</th>}
            </tr>
          </thead>
          {series.map(s => (
            <tbody key={s.model.id}>
              {compact && (
                <tr>
                  <th scope="rowgroup" colSpan={5} style={{ color: modelColor(s.model) }}>
                    {shortName(s.model.name)}<span className="u-muted">{s.plan.name}</span>
                  </th>
                </tr>
              )}
              {s.points.map((p, i) => (
                <tr key={p.effort}>
                  {!compact && i === 0 && (
                    <th scope="rowgroup" rowSpan={s.points.length} style={{ color: modelColor(s.model) }}>
                      {shortName(s.model.name)}
                    </th>
                  )}
                  <th scope="row">{EFFORT_LABEL[p.effort]}</th>
                  <td>{p.score}</td>
                  <td>{taskCost(s, p.effort)}</td>
                  <td className="u-count">{fmtTasks(p.tasks)}</td>
                  <td className="u-muted" title={rangeText(s.plan, sel.window, s.model)}>
                    {p.lo !== p.hi ? `${fmtTasks(p.lo)}–${fmtTasks(p.hi)}` : '—'}
                  </td>
                  {!compact && <td>{s.plan.name}</td>}
                </tr>
              ))}
            </tbody>
          ))}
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
  const [pareto, setPareto] = useState(false);
  const reset = () => { setHighlight(null); setEfforts(DEFAULT_EFFORTS); setOff(DEFAULT_OFF); setPareto(false); };
  const filtered = pareto || off.length !== DEFAULT_OFF.length || DEFAULT_OFF.some((m) => !off.includes(m)) || efforts.length !== DEFAULT_EFFORTS.length ||
    DEFAULT_EFFORTS.some((e) => !efforts.includes(e));
  const plans = plansAt(data, tier);
  const available = plans.filter((p) => p.windows[win]);
  const visiblePlans = available.filter((p) => series.some((s) => s.plan.id === p.id));
  const missing = plans.filter((p) => !p.windows[win]).map((p) => p.name);
  const limitNote = missing.length > 0 && (
    <p className="u-note">{missing.join(' and ')} {missing.length === 1 ? 'has' : 'have'} no 5-hour limit.</p>
  );
  const effortKey = efforts.filter((e) => series.some((s) => s.points.some((p) => p.effort === e)))
    .map((e) => `${EFFORT_SHORT[e]} = ${EFFORT_LABEL[e]}`).join(' · ');
  // The card looks like the chart on the page: axis label, the plans, the chart, one small source line.
  const card = (kind: ChartKind): CardText => ({
    yLabel: kind === 'dots' ? 'Intelligence Index ↑' : `Tasks per ${per(win)} (log scale)`,
    legend: [`$${tier}/mo`, ...visiblePlans.map((p) => p.name)],
    effortKey: kind === 'bars' ? effortKey : undefined,
  });
  const savePng = (kind: ChartKind) => downloadChart(
    kind === 'dots'
      ? <Chart series={series} sel={sel} highlight={null} fixedWidth={PNG_WIDTH} fixedHeight={PNG_HEIGHT} pareto={pareto} />
      : <BarChart series={series} sel={sel} highlight={null} rows={false} fixedWidth={PNG_WIDTH} fixedHeight={PNG_HEIGHT} />,
    card(kind), fileName(tier, win === 'weekly' ? 'weekly' : '5-hour', kind), mobile);

  const flipEffort = (e: Effort) =>
    setEfforts((cur) => (cur.includes(e) ? (cur.length > 1 ? cur.filter((x) => x !== e) : cur) : ALL_EFFORTS.filter((x) => x === e || cur.includes(x))));
  const flipModel = (id: string) => setOff((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const filters = (
    <aside className="u-side" aria-label="Chart options">
      <div className="u-side-in">
        <div className="u-side-title">
          <h2>Models <span>{series.length}</span></h2>
          <button type="button" className="u-reset" title="Reset view" aria-label="Reset view" onClick={reset} disabled={!filtered}>
            <ArrowCounterClockwise aria-hidden="true" size={16} />
          </button>
        </div>
        <fieldset>
          <legend>Thinking level</legend>
          <div className="u-efforts">
            {ALL_EFFORTS.map((e) => (
              <button
                key={e}
                type="button"
                title={EFFORT_LABEL[e]}
                aria-label={EFFORT_LABEL[e]}
                aria-pressed={efforts.includes(e)}
                disabled={efforts.length === 1 && efforts[0] === e}
                onClick={() => flipEffort(e)}
              >
                {e === 'xhigh' ? 'X-high' : EFFORT_LABEL[e]}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="u-sr">Models by plan</legend>
          {data.companies.map((c) => {
            const plan = available.find((p) => p.company === c.id);
            if (!plan) return null;
            return (
              <div key={c.id} className="u-company">
                <h3 className="u-company-name"><ProviderMark company={c.id} />{plan.name}</h3>
                <ul>
                  {rows
                    .filter((r) => r.model.company === c.id)
                    .map((r) => (
                      <li key={r.model.id}>
                        <button
                          type="button"
                          className={`u-model is-${r.state}`}
                          aria-label={r.reason ? `${r.model.name}, ${r.reason}` : r.model.name}
                          aria-pressed={r.state === 'on'}
                          disabled={r.state === 'absent'}
                          onPointerEnter={(e) => { if (e.pointerType === 'mouse' && r.state === 'on') setHighlight(r.model.id); }}
                          onPointerLeave={() => setHighlight(null)}
                          onFocus={() => { if (r.state === 'on') setHighlight(r.model.id); }}
                          onBlur={() => setHighlight(null)}
                          onClick={() => { setHighlight(null); flipModel(r.model.id); }}
                          style={{ color: modelColor(r.model) }}
                        >
                          <span className="u-model-name">{shortName(r.model.name)}</span>
                          {r.reason && <span className="u-reason">{r.reason}</span>}
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            );
          })}
        </fieldset>
        {limitNote}
      </div>
    </aside>
  );

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <UsageHeader>
        <div className="u-switches">
          <fieldset>
            <legend className="u-sr">Monthly plan</legend>
            <div className="u-chips">
              {data.tiers.map((t) => (
                <Toggle key={t} on={tier === t} onClick={() => setTier(t)}>${t}<span className="u-rate">/mo</span></Toggle>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="u-sr">Usage limit</legend>
            <div className="u-chips">
              {data.windows.map((w) => (
                <Toggle key={w.id} on={win === w.id} onClick={() => setWin(w.id)}>
                  {w.id === 'weekly' ? 'Weekly' : '5-hour'}
                </Toggle>
              ))}
            </div>
          </fieldset>
        </div>
        <a className="u-method-link" href="/usage/methodology/">Methodology</a>
        {mobile && available.length > 0 && (
          <button className="u-options" type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
            <SlidersHorizontal size={16} aria-hidden="true" /> Models <span>{series.length}</span>
          </button>
        )}
      </UsageHeader>

      <main className="u-main u-dashboard" id="main">
        <div className={`u-layout${available.length ? '' : ' is-unavailable'}`}>
          <div className="u-figure">
            <div className="u-head">
              <h1>How far each AI plan goes</h1>
              {series.length > 0 && <p className="u-lede">A task is an average question on the <a href={AA_URL}>Artificial Analysis Intelligence Index</a>.</p>}
            </div>
            {mobile && series.length > 0 && <div className="u-key">
              {visiblePlans.map(p => (
                <span key={p.id}><ProviderMark company={p.company} />{p.name}</span>
              ))}
            </div>}
            {series.length > 0 && (
              <div className="u-chart-head">
                <div className="u-ylabel">Intelligence Index ↑</div>
                <button className="u-pareto-toggle" type="button" aria-pressed={pareto} onClick={() => setPareto(!pareto)}
                  title="Highlight the best scores at each task count">
                  <ChartLineUp size={16} aria-hidden="true" /> Pareto line
                </button>
                <PngButton chart="scatter plot" make={() => savePng('dots')} />
              </div>
            )}
            {mobile && available.length > 0 && limitNote}
            {series.length > 0 ? (
              <Chart series={series} sel={sel} highlight={highlight} pareto={pareto} />
            ) : (
              <div className="u-empty" role="status">
                {available.length ? (
                  <>No models match these filters.<button type="button" onClick={reset}>Reset view</button></>
                ) : (
                  <>No ${tier} plan has a 5-hour limit.<button type="button" onClick={() => setWin('weekly')}>Switch to Weekly</button></>
                )}
              </div>
            )}
            {series.length > 0 && (
              <section className="u-bars" aria-labelledby="bars-h">
                <div className="u-chart-head">
                  <h2 id="bars-h">Tasks per {per(win)} <span>(log scale)</span></h2>
                  <PngButton chart="bar chart" make={() => savePng('bars')} />
                </div>
                {!mobile && <p className="u-lede">{effortKey}</p>}
                <BarChart series={series} sel={sel} highlight={highlight} rows={mobile} />
              </section>
            )}
            <p className="u-foot">
              <a href="/usage/methodology/">Methodology</a>
            </p>
          </div>

          {available.length > 0 && (mobile ? (
            <dialog closedby="any" className="u-drawer" ref={dialog} aria-label="Filter chart">
              {filters}
              <button type="button" className="u-done" onClick={() => dialog.current?.close()}>
                {series.length ? 'Show chart' : 'Close filters'}
              </button>
            </dialog>
          ) : filters)}

        </div>
        {series.length > 0 && <PointsTable series={series} sel={sel} />}

      </main>
    </>
  );
}
