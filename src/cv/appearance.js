export function mountAppearance() {
  const appearance = document.getElementById('appearance');
  const systemScheme = matchMedia('(prefers-color-scheme: dark)');
  let followsDevice = true;
  try {
    followsDevice = !['light', 'dark'].includes(
      localStorage.getItem('rgd-appearance') ?? localStorage.getItem('theme'),
    );
  } catch {}
  function applyAppearance(mode, save = false) {
    if (!['dark', 'light'].includes(mode)) return;
    const dark = mode === 'dark';
    document.documentElement.dataset.theme = mode;
    appearance.setAttribute('aria-pressed', String(dark));
    appearance.title = dark ? 'Use light mode' : 'Use dark mode';
    if (save) {
      followsDevice = false;
      try {
        localStorage.setItem('rgd-appearance', mode);
      } catch {}
    }
    drawLungs(dark);
  }
  appearance.addEventListener('click', () =>
    applyAppearance(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light', true),
  );
  systemScheme.addEventListener('change', (event) => {
    if (followsDevice) applyAppearance(event.matches ? 'dark' : 'light');
  });

  applyAppearance(document.documentElement.dataset.theme);
}
function drawLungs(dark) {
  const ctx = document.querySelector('.lead canvas').getContext('2d');
  ctx.setTransform(3, 0, 0, 3, 0, 0);
  ctx.clearRect(0, 0, 500, 420);

  let seed = 154;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function dot(x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function line(x, y, u, v, w, color) {
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
  }
  for (const x of [26, 474])
    for (const y of [40, 388]) {
      line(x - 5, y, x + 5, y, 1, '#797975');
      line(x, y - 5, x, y + 5, 1, '#797975');
    }
  for (let i = 0; i < 12000; i++) {
    const t = random() * 144,
      x = (random() - 0.5) * 24;
    ctx.fillStyle = dark ? '#ff7248' : '#d6330d';
    if (random() < 0.18 + 0.42 * Math.pow(x / 12, 2) + 0.2 * Math.cos(0.85 * t))
      dot(250 + x + 2 * Math.sin(t / 26), 21 + t, 0.65 * random() + 0.26);
  }
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(250, 0);
    ctx.scale(side, 1);
    const path = new Path2D(
      'M42 92 C61 39 96 32 126 65 C181 126 207 227 210 310 C211 361 201 396 168 381 Q134 364 91 357 ' +
        (side < 0
          ? 'C44 347 17 341 18 294 Q22 243 27 179'
          : 'C67 352 55 341 72 303 Q83 280 51 249 Q15 218 27 179') +
        ' Q28 128 42 92Z',
    );
    ctx.save();
    ctx.clip(path);
    ctx.fillStyle = dark ? '#ff7047' : '#df3510';
    for (let i = 0; i < 118000; i++) {
      const x = random() * 215,
        y = random() * 390;
      let density =
        0.21 +
        0.56 * ((x - 113) / 98) ** 2 +
        0.24 * ((y - 226) / 175) ** 2 +
        0.09 * Math.sin(y / 13 + x / 46) +
        0.08 * Math.sin(x / 10 + y / 40) +
        0.24 * Math.exp(-((x - 70) ** 2 + (y - 190) ** 2) / 3000);
      density += 0.5 * Math.exp(-Math.abs(y - 208 - 0.53 * x) / 5);
      if (side < 0) density += 0.38 * Math.exp(-Math.abs(y - 206 + 0.07 * x) / 4);
      if (random() < density) dot(x, y, random() * 0.84 + 0.24);
    }
    ctx.restore();
    function branch(x, y, X, Y, width, depth) {
      const color = dark ? (depth > 3 ? '#ff916e' : '#fc7b51') : depth > 3 ? '#c5310e' : '#df4019';
      ctx.lineCap = 'round';
      line(x, y, X, Y, width * 1.25, color);
      line(x, y, X, Y, width * 0.73, dark ? '#171916' : '#faf9f4');
      for (let j = 0; j < width * 14; j++) {
        const t = random();
        ctx.fillStyle = color;
        dot(
          x + (X - x) * t + width * (random() - 0.5),
          y + (Y - y) * t + width * (random() - 0.5),
          random() * 0.78,
        );
      }
      if (!depth) return;
      let a = Math.atan2(Y - y, X - x),
        len = Math.hypot(Y - y, X - x);
      for (let s of [-1, 1]) {
        let ang = a + s * (0.23 + random() * 0.67),
          l = len * (0.58 + random() * 0.24);
        const u = X + Math.cos(ang) * l,
          v = Y + Math.sin(ang) * l;
        if (ctx.isPointInPath(path, (250 + u * side) * 3, v * 3))
          branch(X, Y, u, v, width * 0.65, depth - 1);
      }
    }
    branch(0, 159, 58, 198, 14, 0);
    branch(51, 194, 75, 144, 7, 6);
    branch(59, 197, 117, 177, 6, 6);
    branch(56, 197, 96, 238, 9, 0);
    branch(94, 236, 154, 236, 6, 5);
    branch(94, 236, 112, 299, 7, 6);
    branch(101, 262, side < 0 ? 62 : 90, 312, 4, 5);
    ctx.restore();
  }
}
