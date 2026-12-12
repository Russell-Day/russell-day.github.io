function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function stroke(c, path, color, w = 1) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke(new Path2D(path));
}
function text(c, s, x, y, size, color = '#34352f', font = 'monospace') {
  c.fillStyle = color;
  c.font = size + 'px ' + font;
  c.fillText(s, x, y);
}
function dots(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
export function film(c) {
  // Synthetic projection. Accumulate the attenuating structures in soft layers.
  let seed = 7921;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const layer = document.createElement('canvas');
  layer.width = 600;
  layer.height = 380;
  const p = layer.getContext('2d');

  p.lineCap = p.lineJoin = 'round';
  const gray = (n) => 'rgb(' + n + ',' + n + ',' + n + ')';
  function shape(d, v, a = 1, w = 0) {
    p.globalAlpha = a;
    p.fillStyle = p.strokeStyle = gray(v);
    if (w) {
      p.lineWidth = w;
      p.stroke(new Path2D(d));
    } else p.fill(new Path2D(d));
  }
  function haze(x, y, w, h, v, a, angle = 0) {
    p.save();
    p.translate(x, y);
    p.rotate(angle);
    p.scale(w, h);
    const g = p.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, gray(v));
    g.addColorStop(1, 'rgba(' + v + ',' + v + ',' + v + ',0)');
    p.fillStyle = g;
    p.globalAlpha = a;
    p.fillRect(-1, -1, 2, 2);
    p.restore();
  }
  const base = layer.cloneNode().getContext('2d');
  function expose(blur, opacity = 1, add = false) {
    base.filter = blur ? 'blur(' + blur + 'px)' : 'none';
    base.globalAlpha = opacity;
    base.globalCompositeOperation = add ? 'lighter' : 'source-over';
    base.drawImage(layer, 0, 0, 600, 380);
    p.clearRect(0, 0, 600, 380);
  }
  function sides(draw) {
    for (const sign of [-1, 1]) {
      p.save();
      p.translate(300, 0);
      p.scale(sign, 1);
      draw(sign);
      p.restore();
    }
  }
  c.save();
  base.fillStyle = '#101010';
  base.fillRect(0, 0, 600, 380);
  shape(
    'M234 -50 Q244 17 137 24 Q-3 21 26 136 L1 410 H95 L106 159 L94 410 H501 L493 151 L516 410 H609 L574 136 Q600 23 455 24 Q356 14 369 -50Z',
    128,
  );
  haze(300, 280, 265, 430, 197, 1);
  sides(() => {
    haze(183, 108, 76, 125, 185, 0.8);
    haze(211, 236, 35, 195, 19, 0.55, -0.08);
    haze(105, 265, 121, 75, 228, 0.51, -0.35);
    haze(135, 355, 124, 56, 211, 0.75);
  });
  expose(5);
  sides((sign) => {
    p.translate(0, sign * 3);
    const lung =
      'M23 101 C21 56 42 23 70 28 C128 34 163 99 169 157 C181 210 173 290 181 333 C142 301 84 307 46 322 C2 291 26 190 23 101Z';
    shape(lung, 74);
    shape(lung, 115, 0.56, 8);
    haze(104, 172, 90, 184, 16, 0.84, -0.24);
    haze(122, 260, 78, 100, 22, 0.74);
    haze(68, 85, 42, 89, 32, 0.78, -0.39);
    haze(46, 192, 54, 137, 151, 0.75);
  });
  expose(3);
  // Mediastinum, heart and diaphragmatic domes
  shape(
    'M274 75 C276 121 249 148 268 181 C274 204 234 245 259 291 Q267 306 267 316 L385 323 Q409 292 391 258 C388 234 353 219 356 176 Q358 159 342 145 C365 102 332 93 325 98 L318 49Z',
    157,
  );
  haze(326, 272, 87, 145, 220, 0.85);
  haze(333, 124, 22, 27, 210, 0.95);
  shape('M115 344 Q152 276 231 293 Q262 296 287 318 L329 329 C388 306 430 291 485 349 L499 401 H102Z', 181);
  haze(208, 306, 101, 67, 226, 0.96);
  haze(417, 318, 84, 69, 210, 0.87);
  haze(400, 333, 40, 17, 39, 0.91, -0.1);
  haze(307, 379, 211, 55, 113, 0.7);
  expose(1.76);
  // Vertebral column and airway
  haze(301, 154, 40, 342, 213, 0.37);
  for (let i = 0; i < 21; i++) {
    const y = i * 14 + i * i * 0.28,
      x = 300 + Math.sin(i * 0.37) * 2;
    p.save();
    p.translate(x, y);
    p.scale(0.72 + i * 0.032, 0.91 + i * 0.029);
    shape('M-16 -7 Q0 -4 16 -7 L15 6 Q0 4 -15 6Z', 246, 0.22);
    shape('M-15 5 Q0 3 15 5', 251, 0.28, 2);
    for (const s of [-1, 1]) haze(12 * s, 1, 6, 6, 95, 0.45);
    haze(0, 0, 5, 10, 255, 0.47);
    p.restore();
  }
  shape('M298 -10 Q301 59 296 109 Q296 134 263 158 M296 119 Q303 138 349 158', 42, 0.52, 15);
  shape('M297 119 Q313 139 346 154 M296 119 L269 153', 52, 0.48, 8);
  expose(3.2);
  sides((sign) => {
    p.translate(0, sign * 3);
    // Branching vessels from the hila
    function branch(x, y, a, len, w, depth) {
      if (depth <= 0 || x > 161 || y > 297 || y < 44 || x < 21) return;
      const b = a + (rand() - 0.5) * 0.53;
      const X = x + Math.cos(b) * len,
        Y = y + Math.sin(b) * len;
      const path =
        'M' +
        x +
        ' ' +
        y +
        ' Q' +
        (x + Math.cos(a) * len * 0.55) +
        ' ' +
        (y + Math.sin(a) * len * 0.55) +
        ' ' +
        X +
        ' ' +
        Y;
      shape(path, 226, 0.11, w * 1.75);
      shape(path, 251, 0.24, w);
      if (w > 3.5) shape(path, 42, 0.53, w * 0.51);
      branch(X, Y, b, len * (0.7 + rand() * 0.29), w * 0.72, depth - 1);
      branch(X, Y, b + (rand() > 0.5 ? 1 : -1) * (0.4 + rand() * 0.83), len * 0.66, w * 0.48, depth - 1);
    }
    const y = sign === 1 ? 154 : 170;
    haze(46, y, 24, 44, 213, 0.74);
    shape('M30 ' + (y - 8) + ' q28 -10 29 25 t31 80', 216, 0.42, 8);
    shape('M32 ' + (y - 8) + ' q26 -10 29 25 t27 80', 50, 0.56, 4);
    for (let j = 0; j < 17; j++)
      haze(37 + rand() * 23, y - 11 + rand() * 46, 4 + rand() * 8, 6 + rand() * 15, 237, 0.57);
    for (let i = 0; i < 13; i++)
      branch(35 + rand() * 21, y - 5 + rand() * 24, i * 0.25 - 1.53, 18 + rand() * 18, 2 + rand() * 2, 6);
    for (let i = 0; i < 5; i++)
      branch(49 + rand() * 19, y + 28, 0.95 + rand() * 0.72, 36, 3 + rand() * 2, 6);
  });
  expose(0.79, 0.5);
  sides((sign) => {
    p.translate(0, sign * 2);
    function bone(d, w, v) {
      shape(d, v, 0.96, w);
      shape(d, v * 0.47, 1, w - 2.8);
    }
    for (let i = 0; i < 11; i++) {
      const y = 27 + i * 23 + i * i * 0.44 + rand() * 2;
      const x = [94, 126, 147, 161, 172, 177, 181, 180, 175, 159, 122][i];
      const dy = 31 + i * 2;
      const d =
        'M14 ' +
        y +
        ' C' +
        x * 0.38 +
        ' ' +
        (y - 16) +
        ' ' +
        (x - 18) +
        ' ' +
        (y - 6) +
        ' ' +
        x +
        ' ' +
        (y + dy);
      bone(d, 10 + i * 0.41, 73 - i * 1.7);
      if (i < 9) {
        const front =
          'M' +
          x +
          ' ' +
          (y + dy) +
          ' C' +
          (x + 11) +
          ' ' +
          (y + dy + 21) +
          ' ' +
          (x - 44) +
          ' ' +
          (y + dy + 50) +
          ' ' +
          x * 0.33 +
          ' ' +
          (y + dy + 59);
        bone(front, 9 + i * 0.29, 40 - i * 2);
      }
    }
    bone('M22 79 C59 92 110 36 146 42 Q161 47 174 45', 13, 102);
    bone('M163 44 Q194 26 226 52 L204 62', 10, 55);
    bone('M196 65 Q184 140 174 176 Q149 168 136 95 Q143 72 196 65Z', 5, 36);
    shape('M196 65 Q184 140 174 176 Q149 168 136 95Z', 15, 0.18);
    bone('M210 148 Q204 123 195 106 C177 55 251 43 251 94 Q243 138 247 222', 9, 45);
    haze(223, 93, 38, 39, 48, 0.59);
  });
  p.globalCompositeOperation = 'destination-out';
  haze(300, 182, 66, 485, 0, 1);
  haze(300, 175, 46, 437, 0, 1);
  haze(303, 344, 257, 93, 0, 0.93);
  sides(() => {
    haze(105, 338, 65, 47, 0, 0.95);
    haze(247, 221, 48, 100, 0, 1);
  });
  p.globalCompositeOperation = 'source-over';
  expose(0.94, 0.98, true);
  haze(390, 217, 15, 14, 249, 0.85);
  haze(391, 217, 10, 11, 255, 0.95);
  haze(389, 216, 10, 10, 255, 0.87);
  shape('M384 217 Q385 211 390 211 Q398 211 396 219 Q394 224 387 223Z', 247, 0.87);
  expose(1.05);
  c.drawImage(base.canvas, 0, 0);
  c.restore();
  // Fine film grain over low-frequency, irregular tissue texture.
  const pixels = c.getImageData(0, 0, 1200, 760),
    data = pixels.data;
  const grain = new Float32Array(1200 * 760);
  for (const step of [7, 18, 52, 118]) {
    const cols = Math.ceil(1200 / step) + 1;
    const noise = Float32Array.from(
      { length: cols * (Math.ceil(760 / step) + 1) },
      () => 11 * (rand() - 0.5),
    );
    for (let y = 0; y < 760; y++) {
      let k = y * 1200;
      const b = (y % step) / step;
      let i = Math.floor(y / step) * cols;
      for (let x = 0; x < 1200; x += step, i++) {
        let a = noise[i] * (1 - b) + noise[i + cols] * b;
        const delta = (noise[i + 1] * (1 - b) + noise[i + cols + 1] * b - a) / step;
        for (let j = 0; j < step && x + j < 1200; j++, a += delta) grain[k++] += a;
      }
    }
  }
  for (let i = 0; i < data.length; i += 4) {
    const v = data[i] + grain[i / 4] + (rand() + rand() + rand() - 1.5) * 15;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
  }
  c.putImageData(pixels, 0, 0);
  c.save();
  c.fillStyle = '#eee';
  c.font = 'bold 22px monospace';
  c.fillText('R', 29, 46);
  c.fillText('L', 555, 46);
  c.restore();
}

export function code(c, t) {
  const r = rng(713);
  text(c, Math.round(133 - 122 * t) + ' lines', 34, 86, 72, '#20231f', 'Georgia');
  text(c, t > 0.5 ? 'JSON' : 'SQL', 506, 77, 22, '#be3515');
  for (let i = 0; i < 133; i++) {
    const col = Math.floor(i / 34),
      y = 122 + (i % 34) * 6.7,
      ind = Math.round(r() * 3) * 7,
      x = 39 + col * 133 + ind,
      len = 25 + r() * 72;
    c.fillStyle = '#d8d3c7';
    c.fillRect(x, y, len, 3.7);
    const k = i < 11 ? 1 : Math.max(0, Math.min(1, (133 - i - 122 * t) * 0.45));
    c.fillStyle = i < 11 ? '#d63814' : '#4b4c45';
    c.fillRect(x, y, len * k, 3.7);
  }
}
export function auc(c, t) {
  const r = rng(119);
  text(c, '0.89', 41, 117, 103, '#20231e', 'Georgia');
  text(c, 'AUC', 258, 113, 26, '#a4341b');
  const start = 46,
    base = 510;
  c.setLineDash([4, 4]);
  stroke(c, 'M500 135V316', '#bfb5a6', 1.6);
  c.setLineDash([]);
  for (let i = 0; i < 2; i++) {
    const y = 188 + 97 * i,
      em = i ? t : 1 - t;
    text(
      c,
      i ? 'MODEL EXTRACTION' : 'MANUAL EXTRACTION',
      start,
      y - 14,
      18,
      em > 0.5 ? '#ad2e15' : '#52554b',
    );
    c.fillStyle = '#dbd6ca';
    c.fillRect(start, y, base, 29);
    c.fillStyle =
      'rgb(' +
      Math.round(83 + 129 * em) +
      ',' +
      Math.round(87 - 32 * em) +
      ',' +
      Math.round(76 - 54 * em) +
      ')';
    c.fillRect(start, y, 454, 29);
    c.fillStyle = '#f8eed5aa';
    for (let j = 0; j < 1550; j++) c.fillRect(start + r() * 452, y + r() * 28, r() * 1.65, 1.25);
  }
  text(c, '0', 43, 349, 17);
  text(c, '0.89', 478, 349, 17, '#a0361b');
  text(c, '1', 548, 349, 17);
}
export function moon(c) {
  const r = rng(27);
  c.fillStyle = '#dedbc2';
  for (let i = 0; i < 230; i++) dots(c, r() * 600, r() * 340, r() * 1.2);
  for (let i = 0; i < 62000; i++) {
    const x = r() * 232 - 116,
      y = r() * 232 - 116;
    if (x * x + y * y < 13225) {
      const shadow = (x - 47) ** 2 + (y + 37) ** 2 < 12100;
      c.fillStyle = shadow ? '#48493d' : '#eee7c9';
      if (!shadow || r() > 0.65) dots(c, x + 302, y + 172, r() * 0.93 + 0.26);
    }
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 150; i++) {
      const x = r() * 600,
        y = 239 + j * 42 + 53 * Math.sin(x / 143) + 22 * Math.cos(x / 42),
        h = r() * 72 + 22;
      c.fillStyle = ['#626352', '#36392d', '#161914'][j];
      c.fillRect(x, y, 1, 180);
      for (let q = 0; q < 300; q++) {
        const z = r();
        c.fillRect(x + (r() - 0.5) * z * h * 0.45, y + z * h, 2, 4);
      }
      c.fillRect(x - h * 0.12, y + h * 0.92, h * 0.26, 148);
    }
}
// Weights for the full search, the reviewers' selection and each model's flags.
// A direct jump between any two states interpolates only those states.
export function papersFound(c, [all, eligible, flagged]) {
  const ink = '#34362f',
    red = '#cc3816',
    r = rng(124);
  const count = Math.round(3293 * all + 18 * eligible + 29 * flagged);
  text(c, count.toLocaleString('en-US'), 34, 86, 72, '#20231f', 'Georgia');
  c.textAlign = 'right';
  const labels = ['ARTICLES', 'ELIGIBLE STUDIES', 'FLAGGED PAPERS'];
  [all, eligible, flagged].forEach((v, j) => {
    c.globalAlpha = Math.max(0, 2 * v - 1);
    text(c, labels[j], 562, 78, 21, red);
  });
  c.textAlign = 'left';
  c.globalAlpha = 1;
  const zoom = 1 - all;
  // A full search is 37 columns of 89 short title lines. Pull out the two
  // comparison groups, keeping the 16 true positives in the left column.
  if (all > 0) {
    const remaining = 3262 * all,
      small = rng(428);
    c.fillStyle = '#4b4c45';
    c.globalAlpha = Math.min(1, all * 3);
    for (let i = 31; i < 3293; i++) {
      const col = Math.floor(i / 89),
        row = i % 89;
      const w = (5 + small() * 7) * Math.min(1, Math.max(0, (remaining - (i - 31)) / 45 + all));
      if (w > 0) c.fillRect(37 + col * 14.35 + small() * 1.6, 119 + row * 2.55, w, 1.45);
    }
  }
  function group(n, offset, x, weight, color) {
    c.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const destX = x + Math.floor(r() * 3) * 9,
        destY = 118 + i * 11.8;
      const width = 114 + r() * 96;
      const pos = all * (119 + (offset + i) * 2.55) + zoom * destY;
      const fraction = Math.min(1, Math.max(0, weight * (n + 2) - i));
      c.globalAlpha = fraction;
      c.fillRect(
        38 * all + destX * zoom,
        pos,
        (all * (6 + r() * 6) + zoom * width) * fraction,
        1.45 * all + 6 * zoom,
      );
    }
  }
  group(16, 0, 38, 1, red);
  group(2, 16, 324, all + Math.max(0, eligible - flagged), ink);
  group(13, 18, 324, all + Math.max(0, flagged - eligible), ink);
  c.globalAlpha = zoom;
  text(c, '16 eligible & flagged', 38, 347, 19, '#ac3115');
  c.globalAlpha = Math.max(0, eligible - flagged);
  text(c, '2 missed', 325, 347, 19, ink);
  c.globalAlpha = Math.max(0, flagged - eligible);
  text(c, '13 ineligible', 325, 347, 19, ink);
}
function box(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
function paper(c, x, y, w, h, color) {
  c.save();
  c.shadowColor = '#372d2135';
  c.shadowOffsetX = 5;
  c.shadowOffsetY = 9;
  c.shadowBlur = 24;
  box(c, x, y, w, h, color);
  c.restore();
}
function fillShape(c, path, ink) {
  c.fillStyle = ink;
  c.fill(new Path2D(path));
}
function grain(c, x, y, w, h, n, r, color) {
  c.fillStyle = color;
  for (let i = 0; i < n; i++) c.fillRect(x + r() * w, y + r() * h, 1 + r() * 0.5, 1.25);
}
export function audit(c, t) {
  const r = rng(452),
    ink = '#232922',
    red = '#c63315';
  for (let j = 0; j < 2; j++) {
    c.save();
    c.translate(j ? 323 : 44, j ? 66 : 51);
    c.rotate(j ? 0.056 : -0.063);
    paper(c, 0, 0, 232, 275, j ? '#fcf9ef' : '#fbfaf4');
    box(c, 19, 22, 13, 13, j ? red : ink);
    text(c, j ? 'BILLING' : 'VISIT NOTE', 44, 34, 18, ink);
    box(c, 19, 51, 194, 1, '#9c9f92');
    for (let i = 0; i < 3; i++) box(c, 19, 67 + i * 11, 106 + r() * 81, 4, '#d4d2c8');
    text(c, j ? 'BILLED AS' : 'VISIT TYPE', 20, 133, 15, '#64655e');
    box(c, 16, 145, 199, 43, j ? (t > 0.5 ? '#ffd4bf' : '#e9e8df') : '#d7e4ce');
    if (j && t < 0.5) {
      text(c, '?', 106, 177, 34, '#75756e', 'Georgia');
    } else {
      c.textAlign = 'center';
      text(c, j ? 'In person' : 'Video visit', 116, 174, 24, j ? red : ink, 'Georgia');
      c.textAlign = 'start';
    }
    for (let i = 0; i < 4; i++) box(c, 19, 211 + i * 11, 81 + r() * 105, 4, '#ced0c6');
    grain(c, 0, 0, 232, 275, 3000, r, '#8a776315');
    c.restore();
  }
  c.save();
  c.translate(170 + 260 * t, 207 + 30 * t);
  c.rotate(t * 0.4 - 0.43);
  c.lineCap = 'round';
  stroke(c, 'M56 56L94 94', '#222722', 17);
  stroke(c, 'M56 56L65 65', '#98836b', 10);
  c.strokeStyle = t < 0.5 ? '#3e5441' : red;
  c.lineWidth = 5;
  c.beginPath();
  c.arc(0, 0, 76, 0, 2 * Math.PI);
  c.stroke();
  stroke(c, 'M-64 -10 A65 65 0 0 1 -27 -59', '#ffffffcf', 6);
  c.restore();
}
export function summer(c, k) {
  const r = rng(213);
  if (!k) {
    const phases = [1.15, 0.22, -0.76];
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(24 + i * 188, 67);
      box(c, 0, 0, 176, 214, i === 1 ? '#f1e6cb' : '#d6ccb2');
      grain(c, 0, 0, 176, 214, 4500, r, '#6c56492c');
      const skin = '#ad4222',
        shirt = '#db421c';
      c.save();
      c.beginPath();
      c.rect(0, 0, 176, 214);
      c.clip();
      c.translate(88, 109);
      c.lineCap = 'round';
      stroke(c, 'M-11 54L-16 119M11 54L16 119', '#28312a', 22);
      for (const side of [-1, 1]) {
        const a = phases[i],
          x = side * (20 + Math.cos(a) * 61),
          y = -14 + Math.sin(a) * 61;
        stroke(c, 'M' + side * 18 + ' -14L' + x + ' ' + y, skin, 12);
        stroke(
          c,
          'M' + side * 15 + ' -14L' + side * (20 + Math.cos(a) * 19) + ' ' + (-14 + Math.sin(a) * 19),
          shirt,
          17,
        );
      }
      fillShape(c, 'M-21 -22 Q0 -29 21 -22 L25 13 L20 47 Q0 50 -20 47 L-25 13Z', shirt);
      box(c, -8, -39, 16, 19, skin);
      c.fillStyle = '#bc5834';
      dots(c, 0, -47, 17);
      fillShape(c, 'M-17 -44 Q-22 -70 0 -67 Q17 -68 18 -48 Q8 -53 2 -58 Q-7 -50 -17 -51Z', '#302f26');
      grain(c, -25, -23, 50, 70, 530, r, '#663e281f');
      c.restore();
      c.restore();
    }
    text(c, '01  /  EXERCISE DEMO', 24, 40, 17, '#fff3de');
    text(c, '00:00:03', 491, 40, 17, '#fff3de');
    for (let i = 0; i < 167; i++) {
      let a = 3 + 10 * r() * (1 + Math.sin(i * 0.24));
      box(c, 24 + i * 3.3, 326 - a, 2, 2 * a, '#dfddcd');
    }
    box(c, 299, 293, 2, 65, '#ff6c42');
    fillShape(c, 'M292 293H308L300 304Z', '#ff6c42');
  } else {
    text(c, '02  /  OUTREACH', 34, 47, 18, '#e8e6d8');
    text(c, '1,000+', 31, 149, 97, '#f2e9d8', 'Georgia');
    text(c, 'RECORDS', 339, 145, 19, '#ff805d');
    for (let j = 0; j < 7; j++) {
      const y = 181 + j * 25;
      box(c, 34, y, 526, 1, '#ffffff33');
      text(c, String(j + 1).padStart(2, '0'), 35, y + 18, 14, '#ddd5c3');
      box(c, 78, y + 9, 65 + r() * 115, 6, '#d6cebd');
      box(c, 276, y + 9, 33 + r() * 84, 6, '#acae9f');
      box(c, 444, y + 9, 32 + r() * 72, 6, ['#f16740', '#edb48a', '#b4c9c1'][j % 3]);
    }
  }
}
export function tomato(c) {
  const r = rng(138);
  c.save();
  c.translate(300, 210);
  c.rotate(-0.15);
  for (let j = 0; j < 137000; j++) {
    const x = r() * 360 - 180,
      y = r() * 280 - 140,
      u = x / 167,
      v = y / 130,
      q = u * u + v * v;
    if (q > 0.99 + 0.04 * Math.cos(Math.atan2(y, x) * 7) || q > 1) continue;
    let shade =
      0.25 +
      0.52 * q +
      0.2 * v +
      0.1 * u +
      0.17 * Math.cos(Math.atan2(y + 116, x) * 10) +
      0.55 * Math.exp(-(x * x + (y + 105) ** 2) / 2100);
    shade -= 0.54 * Math.exp(-((x + 95) ** 2 + (y + 48) ** 2) / 600);
    c.fillStyle = r() > 0.2 ? '#da3412' : '#b02e17';
    if (r() < shade) dots(c, x, y, 0.35 + r() * 1.02);
  }
  const leaf = new Path2D(
    'M-13 -113 Q-40 -155 -84 -132 L-12 -99 Q-80 -120 -119 -79 Q-60 -102 -15 -91 Q-36 -72 -19 -42 Q-7 -83 8 -92 Q40 -79 89 -73 Q55 -100 15 -105 Q68 -123 95 -99 Q64 -141 6 -117 Q18 -149 44 -162 L31 -172 Q1 -154 -13 -113Z',
  );
  c.clip(leaf);
  c.fillStyle = '#394931';
  for (let i = 0; i < 26000; i++) dots(c, r() * 230 - 120, r() * 140 - 175, r() * 1.4);
  c.restore();
}
