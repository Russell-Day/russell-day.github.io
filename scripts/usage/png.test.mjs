// Tests for the pure parts of the /usage "Download PNG" card (src/usage/png.ts; Node strips its types).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARD, PLOT, fileName, fitChart, latinFaces, legendLayout } from '../../src/usage/png.ts';

test('fileName names the tier, limit and chart', () => {
  assert.equal(fileName(200, 'weekly', 'bars'), 'russellday-usage-200-weekly-bars.png');
  assert.equal(fileName(20, '5-hour', 'dots'), 'russellday-usage-20-5-hour-dots.png');
});

test('the plot area sits inside the 16:9 card', () => {
  assert.equal(CARD.width / CARD.height, 16 / 9);
  assert.ok(PLOT.x >= 0 && PLOT.x + PLOT.width <= CARD.width);
  assert.ok(PLOT.y >= 0 && PLOT.y + PLOT.height <= CARD.height);
});

test('fitChart scales a wide chart to the plot width and centres nothing across', () => {
  const box = { x: 10, y: 20, width: 1000, height: 600 };
  const f = fitChart(2000, 400, box);
  assert.equal(f.scale, 0.5);
  assert.equal(f.x, 10);
  assert.equal(f.y, 20);
});

test('fitChart scales a tall chart to the plot height and centres it across', () => {
  const box = { x: 0, y: 100, width: 1000, height: 600 };
  const f = fitChart(500, 1200, box);
  assert.equal(f.scale, 0.5);
  assert.equal(f.x, (1000 - 250) / 2);
  assert.equal(f.y, 100);
});

test('fitChart enlarges the offscreen chart into the default plot area', () => {
  const f = fitChart(1104, 520);
  assert.ok(f.scale > 1);
  assert.ok(f.x >= PLOT.x && f.x + 1104 * f.scale <= PLOT.x + PLOT.width + 1e-9);
  assert.ok(520 * f.scale <= PLOT.height + 1e-9);
});

test('latinFaces keeps only latin @font-face rules with their URLs', () => {
  const css = `
/* cyrillic */
@font-face {
  font-family: 'Literata';
  src: url(https://fonts.gstatic.com/s/literata/cyr.woff2) format('woff2');
}
/* latin-ext */
@font-face {
  font-family: 'Literata';
  src: url(https://fonts.gstatic.com/s/literata/ext.woff2) format('woff2');
}
/* latin */
@font-face {
  font-family: 'Literata';
  font-weight: 400;
  src: url(https://fonts.gstatic.com/s/literata/latin.woff2) format('woff2');
}
/* latin */
@font-face {
  font-family: 'Bricolage Grotesque';
  src: url('https://fonts.gstatic.com/s/bricolage/latin.woff2') format('woff2');
}`;
  const faces = latinFaces(css);
  assert.deepEqual(faces.map((f) => f.url), [
    'https://fonts.gstatic.com/s/literata/latin.woff2',
    'https://fonts.gstatic.com/s/bricolage/latin.woff2',
  ]);
  assert.match(faces[0].rule, /^@font-face \{[^}]*font-weight: 400;[^}]*\}$/);
  assert.deepEqual(latinFaces('body { color: red }'), []);
});

test('legendLayout ends the row at the right edge, items in order with gaps', () => {
  const xs = legendLayout(['ab', 'abcd'], 1000, (s) => s.length * 10);
  assert.equal(xs.length, 2);
  assert.ok(xs[0] < xs[1]);
  // last item: dot (13) + gap (8) + label (40) ends at 1000
  assert.equal(xs[1] + 13 + 8 + 40, 1000);
  assert.deepEqual(legendLayout([], 500, () => 0), []);
});
