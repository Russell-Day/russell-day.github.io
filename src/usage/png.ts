// "Download PNG": a 1600×900 card laid out like the chart on the page (axis label, plans, the chart)
// with one small source line at the bottom
// in the page's current theme, drawn without any library: the chart's SVG is cloned with its
// computed styles written inline, the page's fonts are embedded as data URLs, and the whole card
// is drawn to a canvas.

export const CARD = { width: 1600, height: 900, pad: 64 } as const;
/** Where the chart goes inside the card. */
export const PLOT = { x: CARD.pad, y: 104, width: CARD.width - 2 * CARD.pad, height: 736 } as const;
export const ADDRESS = 'russellday.dev/usage';
export const SOURCE = `Data from Artificial Analysis · ${ADDRESS}`;

export type ChartKind = 'bars' | 'dots';

/** "russellday-usage-200-weekly-bars.png" */
export function fileName(tier: number, window: string, kind: ChartKind) {
  return `russellday-usage-${tier}-${window}-${kind}.png`;
}

/** Largest scale that fits a w×h chart into the plot area, and where it then sits (centred across, top-aligned). */
export function fitChart(w: number, h: number, box: { x: number; y: number; width: number; height: number } = PLOT) {
  const scale = Math.min(box.width / w, box.height / h);
  return { scale, x: box.x + (box.width - w * scale) / 2, y: box.y };
}

/**
 * The latin-subset @font-face rules from a Google Fonts stylesheet, with their font URLs.
 * Other subsets (cyrillic, vietnamese, ...) are left out: the card's text is English.
 */
export function latinFaces(css: string): { rule: string; url: string }[] {
  const out: { rule: string; url: string }[] = [];
  for (const m of css.matchAll(/\/\*\s*latin\s*\*\/\s*(@font-face\s*\{[^}]*\})/g)) {
    const url = /url\(([^)]+)\)/.exec(m[1])?.[1]?.replace(/^['"]|['"]$/g, '');
    if (url) out.push({ rule: m[1], url });
  }
  return out;
}

const escapeXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Computed properties that decide how an SVG element looks once it leaves the page's CSS.
const STYLE_PROPS = [
  'fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linejoin',
  'stroke-linecap', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing',
  'paint-order', 'visibility', 'display', 'font-variant-numeric',
];

/** A copy of `svg` that looks the same on its own: every element carries its computed style inline. */
export function inlineStyles(svg: SVGSVGElement): SVGSVGElement {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const from = [svg, ...svg.querySelectorAll('*')];
  const to = [copy, ...copy.querySelectorAll('*')];
  from.forEach((el, i) => {
    const cs = getComputedStyle(el);
    const style = STYLE_PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';');
    const target = to[i] as SVGElement;
    target.setAttribute('style', style);
    target.removeAttribute('class');
    for (const a of ['role', 'aria-label', 'aria-hidden', 'aria-pressed', 'tabindex', 'data-bar', 'data-model']) target.removeAttribute(a);
  });
  return copy;
}

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

let fontCss: Promise<string> | null = null;
/** The page's Google Fonts (latin) as @font-face rules with data URLs; empty if they can't be fetched. */
function embeddedFonts(): Promise<string> {
  fontCss ??= (async () => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"][href*="fonts.googleapis.com"]');
    if (!link) return '';
    try {
      const css = await (await fetch(link.href)).text();
      const faces = latinFaces(css);
      const urls = [...new Set(faces.map((f) => f.url))];
      const data = new Map(await Promise.all(urls.map(async (u) => [u, await toDataUrl(await (await fetch(u)).blob())] as const)));
      return faces.map((f) => f.rule.replace(/url\([^)]+\)/, `url(${data.get(f.url)})`)).join('\n');
    } catch {
      fontCss = null; // try again next time; this card falls back to system fonts
      return '';
    }
  })();
  return fontCss;
}

/** Starts fetching the fonts before the click, so a phone's share sheet still counts as a response to it. */
export function warmFonts() {
  void embeddedFonts();
}

export interface CardText {
  /** The y axis label, top left, as on the page. */
  yLabel: string;
  /** The plans, top right, each with its company's colour (a CSS custom property name such as `--openai`). */
  legend: { label: string; color: string }[];
}

/** Font sizes on the card, about the page's sizes times the chart's scale. */
const SIZE = { head: 22, legend: 19, dot: 6.5, gap: 8, between: 24, source: 15 } as const;

/**
 * Where each legend item starts so the row ends at `right`: a dot, a gap, the label, then the next item.
 * `measure` gives a label's width in px at the legend size.
 */
export function legendLayout(labels: string[], right: number, measure: (s: string) => number): number[] {
  const widths = labels.map((l) => 2 * SIZE.dot + SIZE.gap + measure(l));
  const total = widths.reduce((a, b) => a + b, 0) + SIZE.between * Math.max(0, labels.length - 1);
  const xs: number[] = [];
  let x = right - total;
  for (const w of widths) {
    xs.push(x);
    x += w + SIZE.between;
  }
  return xs;
}

/**
 * The card as SVG markup, laid out like the chart on the page: the y axis label and the plans on top,
 * `chart` (already styled inline) scaled into the plot area, and one small source line at the bottom.
 */
export function cardSvg(chart: SVGSVGElement, text: CardText, colors: { bg: string; ink: string; muted: string; line: string },
  fonts: string, legendColors: string[] = [], measure: (s: string) => number = (s) => s.length * SIZE.legend * 0.55) {
  const w = Number(chart.getAttribute('width'));
  const h = Number(chart.getAttribute('height'));
  const fit = fitChart(w, h);
  chart.setAttribute('x', String(fit.x));
  chart.setAttribute('y', String(fit.y));
  chart.setAttribute('width', String(w * fit.scale));
  chart.setAttribute('height', String(h * fit.scale));
  chart.removeAttribute('style');
  const head = "font-family:'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif";
  const rowY = PLOT.y - 40;
  const xs = legendLayout(text.legend.map((l) => l.label), fit.x + w * fit.scale, measure);
  const legend = text.legend.map((l, k) => `<circle cx="${xs[k] + SIZE.dot}" cy="${rowY - 7}" r="${SIZE.dot}" fill="${legendColors[k] ?? colors.muted}"/>
<text x="${xs[k] + 2 * SIZE.dot + SIZE.gap}" y="${rowY}" fill="${colors.muted}" style="${head};font-size:${SIZE.legend}px;font-weight:500">${escapeXml(l.label)}</text>`).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.width}" height="${CARD.height}" viewBox="0 0 ${CARD.width} ${CARD.height}">
<style>${fonts}</style>
<rect width="100%" height="100%" fill="${colors.bg}"/>
<text x="${fit.x}" y="${rowY}" fill="${colors.ink}" style="${head};font-size:${SIZE.head}px;font-weight:600">${escapeXml(text.yLabel)}</text>
${legend}
${new XMLSerializer().serializeToString(chart)}
<text x="${CARD.width - CARD.pad}" y="${CARD.height - 30}" text-anchor="end" fill="${colors.muted}" style="${head};font-size:${SIZE.source}px;font-weight:500">${escapeXml(SOURCE)}</text>
</svg>`;
}

/** Draws the card for `svg` (a chart in the page, possibly offscreen) and returns it as a PNG. */
export async function chartPng(svg: SVGSVGElement, text: CardText): Promise<Blob> {
  const root = getComputedStyle(document.documentElement);
  const color = (name: string) => root.getPropertyValue(name).trim();
  const colors = { bg: color('--bg') || '#fff', ink: color('--ink') || '#111', muted: color('--muted') || '#555', line: color('--line') || '#ddd' };
  const fonts = await embeddedFonts();
  // The page has the same fonts loaded, so a canvas measures the legend labels as the card will draw them.
  const ctx = document.createElement('canvas').getContext('2d');
  const measure = ctx ? (s: string) => {
    ctx.font = `500 ${SIZE.legend}px 'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif`;
    return ctx.measureText(s).width;
  } : undefined;
  const legendColors = text.legend.map((l) => color(l.color) || colors.muted);
  const markup = cardSvg(inlineStyles(svg), text, colors, fonts, legendColors, measure);
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = CARD.width;
    canvas.height = CARD.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Phones with a share sheet get it (save to Photos, post); everything else downloads the file. */
export async function saveOrShare(blob: Blob, name: string, share: boolean) {
  const file = new File([blob], name, { type: 'image/png' });
  if (share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (err) {
      if ((err as Error).name === 'AbortError') return; // closed the sheet
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
