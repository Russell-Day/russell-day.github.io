export function mountMDST(panel, number) {
  const stories = [
    [
      'Study planner',
      'Project team · Fall 2024',
      'CourseCompanion',
      'My teammates and I built a study planner that pulled due dates from Canvas and blocked off study time in Google Calendar. We took second place at MDST’s project showcase.',
    ],
    [
      'GitHub guide',
      'VP of Education · 2025–26',
      'The first pull request',
      'I wrote a GitHub guide for new members. It walks through picking an issue, submitting a change and getting it merged. Our team trained over 100 students.',
    ],
    [
      'Data Science Night',
      'MIDAS × MDST · Dec 3, 2026',
      'Data Science Night',
      'As MDST president, I helped organize the event with the <a href="https://midas.umich.edu/about/">Michigan Institute for Data and AI in Society</a>. Master’s students presented their research alongside our project teams.',
    ],
  ];
  const exhibits = [
    [
      'EEG patterns',
      'Student poster · MDST EEG Cognitive Modelling',
      'Which brain waves differed?',
      'The team compared EEG recordings from 121 people with and without a history of alcoholism. In several brain regions, the control group showed stronger delta and theta waves.',
    ],
    [
      'World Cup goals',
      'Student poster · MDST Sports Analysis',
      'Can past matches predict goals?',
      'The team used the 2018 and 2022 World Cup qualifiers to predict each European team’s goal total in the 2026 qualifiers. On average, their predictions were off by about six goals per team.',
    ],
  ];
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  // A continuous skyline behind three arched windows. All measurements in viewBox units.
  const centers = [150, 450, 750];
  const arch = 'M-117 292V150a117 117 0 0 1 234 0V292Z';
  const row = (draw) => centers.map((x, i) => `<g transform="translate(${x} 0)">${draw(i)}</g>`).join('');
  // The boards are illustrative. The totals alongside the scene are the attendance figures.
  function board(x, y, k, skew, n) {
    const ink = ['#1a5660', '#943429', '#37416b', '#a24f23', '#245d69'][n % 5];
    const chart = [
      '<path d="M-34 -42L-21 -55L-8 -51L9 -76L20 -67L33 -82" stroke-width="5" fill="none"/>',
      repeat(
        6,
        (j) =>
          `<rect x="${-33 + j * 12}" y="${-43 - ((j * 23 + 6) % 39)}" width="8" height="${((j * 23 + 6) % 39) + 5}"/>`,
      ),
      '<circle cy="-61" r="24" fill="none" stroke-width="12" stroke-dasharray="103 48"/><circle cy="-61" r="24" fill="none" stroke="#dc8d35" stroke-width="12" stroke-dasharray="41 110" stroke-dashoffset="-107"/>',
      repeat(31, (j) => `<circle cx="${j * 2 - 32}" cy="${-44 - j - ((j * 23) % 21)}" r="2.8"/>`),
    ][n % 4];
    return `<g transform="translate(${x} ${y}) scale(${k}) skewY(${skew})">
      <path d="M-114 -1H114L122 66H-127Z" fill="#201c2a"/>
      <path d="M-109 1L-122 59M-82 0L-91 63M-65 5L-68 60M64 0L72 62M106 0L117 61" stroke="#3a3240" stroke-width="5"/>
      <path d="M-100 -24H100L116 -3H-116Z" fill="#b57448"/>
      <path d="M-116 -3H116" stroke="#f2b860" stroke-width="5"/>
      <path d="M-95 -144H95V-17H-95Z" fill="#f8e7c3" stroke="#483543" stroke-width="3"/>
      <path d="M-95 -144L-49 -139V-22L-95 -17ZM95 -144L49 -139V-22L95 -17Z" fill="#ccb693"/>
      <path d="M-90 -137H90V-108H-90Z" fill="${ink}"/>
      <path d="M-76 -126h99M-76 -118h56" stroke="#ffedc6" stroke-width="4"/>
      <circle cx="73" cy="-123" r="8" fill="#f1af4b"/>
      <g stroke="${ink}" fill="${ink}">${chart}</g>
      ${[-86, 55].map((u) => `<path d="M${u} -97h29M${u} -67h25" stroke="${ink}" stroke-width="5"/>${repeat(8, (j) => `<path d="M${u} ${-88 + j * 6 + (j > 2 ? 10 : 0)}h${j % 3 ? 29 : 20}" stroke="#846a55" stroke-width="2.6"/>`)}`).join('')}
      <path d="M-48 -138V-24M48 -138V-24" stroke="#66402a" stroke-width="2" opacity=".42"/>
      <path d="M-39 -29H35" stroke="#ba965f" stroke-width="3"/>
    </g>`;
  }
  // These drawings interpret two of the student posters. No original figures,
  // individual records or presenter information are embedded here.
  const lineOfWaves = (n, w, phase) => {
    let path = '';
    for (let i = 0; i <= w; i += 1.25) {
      const x = i / w;
      const y =
        (Math.sin(x * 30 + phase) * 0.27 +
          Math.sin(x * 51 + phase * 5) * 0.44 +
          Math.sin(x * 116 + phase * 2) * 0.18 +
          Math.cos(x * 97 - phase * 3) * 0.21 +
          Math.sin(x * 7 + phase * 7) * 0.11) *
        n *
        (1 + 0.32 * Math.sin(13 * x + phase * 2));
      path += (i ? 'L' : 'M') + i + ' ' + y.toFixed(1);
    }
    return path;
  };
  const eegArt = `<g stroke-linecap="round" stroke-linejoin="round">
    <g transform="translate(80 79)">
      <path d="M-14 -59L0 -71L14 -59M-58 -16Q-76 -23 -68 -3T-56 14M58 -16Q76 -23 68 -3T56 14" stroke="#604456" fill="none" stroke-width="3.5"/>
      <circle r="60" fill="#f4d39b" stroke="#604456" stroke-width="3"/>
      <g fill="#d97c49"><ellipse rx="33" ry="24" cy="-23"/><ellipse rx="24" ry="29" cx="-29" cy="1"/><ellipse rx="24" ry="29" cx="29" cy="1"/></g>
      <ellipse rx="20" ry="16" cy="-25" fill="#ad422c"/>
      ${[8, 12, 20, 24].map((n, j) => repeat(n, (k) => `<circle cx="${(Math.cos(((k + 0.5) * 6.283) / n) * (11 + j * 14)).toFixed(1)}" cy="${(Math.sin(((k + 0.5) * 6.283) / n) * (11 + j * 14)).toFixed(1)}" r="3" fill="#382f40"/>`)).join('')}
    </g>
    ${repeat(7, (i) => `<path d="M173 ${15 + i * 21}h264" fill="none" stroke="#a99882" stroke-width=".65"/>`)}
    ${repeat(12, (i) => `<path d="M${173 + i * 24} 15v126" stroke="#a99882" stroke-width=".65"/>`)}
    ${['#b94428', '#185960', '#94612c', '#343955'].map((color, i) => `<path class="eeg-trace" transform="translate(173 ${30 + i * 32})" d="${lineOfWaves(12, 264, i + 1)}" stroke="${color}" stroke-width="2.8" fill="none" pathLength="1"/>`).join('')}
  </g>`;
  const pitchArt = `<g>
    <path d="M0 0H241V153H0Z" fill="#175352"/>
    ${repeat(5, (i) => `<path d="M${i * 48} 0h24v153h-24Z" fill="#397565"/>`)}
    <g stroke="#faf0ce" stroke-width="2" fill="none">
      <path d="M8 8H233V145H8ZM120.5 8V145M8 36H43V117H8M233 36H198V117H233M8 57H21V96H8M233 57H220V96H233"/>
      <circle cx="120.5" cy="76.5" r="22"/><circle cx="120.5" cy="76.5" r="1"/>
      <path d="M43 61Q57 76.5 43 92M198 61Q184 76.5 198 92"/>
    </g>
    <g fill="#ffd787">${[
      [27, 75],
      [65, 34],
      [65, 71],
      [60, 112],
      [95, 126],
      [107, 87],
      [98, 31],
      [141, 49],
      [150, 94],
      [181, 36],
      [180, 108],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`)
      .join('')}</g>
    <path class="md-play" d="M65 71L107 87L141 49L180 108L230 75" stroke-dasharray="5 4" fill="none" stroke-width="2.5" stroke="#ffbc5c"/>
    <g fill="#bf472c" stroke="#f7e7bf" stroke-width="1">${[
      [121, 60],
      [145, 116],
      [168, 81],
      [128, 25],
      [196, 52],
      [217, 91],
      [180, 129],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`)
      .join('')}</g>
    <g transform="translate(346 76) rotate(-15)" fill="#f4e6c8" stroke="#1a4145" stroke-width="3" stroke-linejoin="round">
      <circle r="69"/>
      <path d="M0 -27L26 -8L16 22H-16L-26 -8ZM-15 -67L0 -51L15 -67ZM-67 -16L-49 -15L-43 -39L-54 -42ZM67 -16L49 -15L43 -39L54 -42ZM-49 48L-30 41L-24 61L-36 59ZM49 48L30 41L24 61L36 59Z" fill="#1a4145"/>
      <path d="M0 -27V-51M26 -8L49 -15M-26 -8L-49 -15M-16 22L-30 41M16 22L30 41M-30 41L-54 28L-49 -15M30 41L54 28L49 -15M-43 -39L-22 -51L0 -51L22 -51L43 -39M-24 61H24M54 28L64 26M-54 28L-64 26" fill="none"/>
    </g>
  </g>`;
  const exhibition = [
    ['EEG patterns', '#65354b', eegArt],
    ['World Cup goals', '#164c50', pitchArt],
  ];
  const displayPoster = (i) => {
    const [title, ink, art] = exhibition[i];
    return `<g class="md-print md-print-${i}">
      <g transform="translate(${i ? 608 : 20} ${i ? 226 : 198}) skewY(${i ? -6 : 6})">
        <path d="M-18 181H289L309 266H-38Z" fill="#1a1a2a"/>
        <path d="M10 187L-5 246M55 187L50 246M235 187L242 246M266 187L276 246" fill="none" stroke="#33293b" stroke-width="6"/>
        <path d="M-4 143H277L302 185H-30Z" fill="#b07346"/>
        <path d="M-30 185H302" stroke="#efb466" stroke-width="5"/>
        <path d="M-5 165H280" stroke="#693e32" stroke-width="4"/>
        <path d="M0 0H272V165H0Z" fill="#ffeac4" stroke="#372535" stroke-width="4"/>
        <path d="M6 7H266V48H6Z" fill="${ink}"/>
        <text x="16" y="36" font-family="Georgia,serif" font-size="25" font-weight="bold" fill="#fff0ce">${title}</text>
        <g transform="translate(14 58) scale(.56)">${art}</g>
        <path d="M13 153H258" stroke="#c69155" stroke-width="2.4"/>
      </g></g>`;
  };
  const gallery = `
    <g opacity=".78">${repeat(17, (i) => board(15 + i * 55, 302 + (i % 3) * 3, 0.241, 0, i))}</g>
    <g opacity=".94">${repeat(8, (i) => board(i < 4 ? i * 112 + 32 : i * 112 + 86, 319 + (i % 2) * 4, 0.46, i < 4 ? 3 : -3, i + 6))}</g>
    ${repeat(4, (i) => board([76, 284, 616, 824][i], 363 - (i % 3 ? 11 : 0), 0.79, i < 2 ? 5 : -5, i + 3))}
    ${displayPoster(0)}${displayPoster(1)}
    <g transform="translate(450 0)">
      <path d="M-44 339L-73 409M44 339L73 409M0 340V398" stroke="#271827" stroke-width="12"/>
      <path d="M-44 339L-73 409M44 339L73 409" stroke="#ac693d" stroke-width="4"/>
      <rect x="-82" y="203" width="164" height="163" fill="#902b18" stroke="#ffd58a" stroke-width="4"/>
      <g text-anchor="middle" fill="#fff1cf" font-family="Georgia,serif" font-weight="bold">
       <text y="249" font-size="38">DATA</text><text y="284" font-size="29">SCIENCE</text><text y="321" font-size="35">NIGHT</text>
      </g>
      <path d="M-66 331H66" stroke="#f6b766" stroke-width="1.5"/>
      <text x="0" y="352" font-family="Arial,sans-serif" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffdf9c">MIDAS × MDST</text>
    </g>`;
  const studies = `
   <g font-family="Arial,sans-serif" font-size="20" font-weight="bold" fill="#27364a">
    <text x="224" y="237">Canvas</text><text x="480" y="237">Google Calendar</text>
    ${repeat(3, (i) => `<g transform="translate(225 ${260 + i * 33})"><circle cx="6" r="6" fill="${['#c64426', '#1d6969', '#a37027'][i]}"/><path d="M22 0h${94 - i * 10}" stroke="#635444" stroke-width="6"/></g>`)}
    <path d="M376 291H438M423 276L438 291L423 306" fill="none" stroke="#b54124" stroke-width="5"/>
    <path d="M480 250H671V342H480ZM480 281H671M480 312H671M528 250V342M576 250V342M624 250V342" stroke="#bd9c6e" stroke-width="2" fill="none"/>
    <g class="md-times"><path d="M483 254h42v23h-42ZM579 285h42v23h-42Z" fill="#c64426"/><path d="M531 285h42v23h-42ZM627 254h41v23h-41Z" fill="#1d6969"/><path d="M531 316h90v22h-90Z" fill="#bd8429"/></g>
   </g>`;
  const branch = `
   <path d="M251 269H644" fill="none" stroke="#184d59" stroke-width="7"/>
   <path class="md-branch" pathLength="1" d="M280 269C327 269 315 328 365 328H494C546 328 525 269 579 269" fill="none" stroke="#ce4627" stroke-width="7"/>
   ${[280, 390, 466, 579].map((x, i) => `<circle cx="${x}" cy="${i % 3 ? 328 : 269}" r="10" fill="#ffedc9" stroke="${i % 3 ? '#ce4627' : '#184d59'}" stroke-width="6"/>`).join('')}
   <g font-family="Arial,sans-serif" font-size="21" fill="#27364a" text-anchor="middle" font-weight="bold">
     <text x="280" y="243">Issue</text><text x="429" y="311">Pull request</text><text x="579" y="243">Merge</text>
   </g>`;
  const closeup = (title, art) => `<g class="md-sheet">
   <path d="M180 361H720L753 446H147Z" fill="#171828"/>
   <path d="M181 380H719L746 401H154Z" fill="#ac663e"/><path d="M154 401H746" stroke="#f2bf71" stroke-width="4"/>
   <rect x="186" y="134" width="528" height="248" fill="#f7e8c5" stroke="#2e2430" stroke-width="5"/>
   <rect x="196" y="144" width="508" height="62" fill="#183947"/>
   <text x="224" y="186" font-size="34" font-family="Georgia,serif" fill="#fff1d1">${title}</text>
   <path d="M222 359H678" stroke="#9c6946" stroke-width="2"/>${art}</g>`;
  function station(i) {
    return `<g class="md-place">
      <g class="md-pool">
       <path d="M-35 72L-149 392Q0 443 149 392L35 72Z" fill="url(#md-beam)"/>
       <ellipse cy="398" rx="149" ry="35" fill="url(#md-glow)"/>
       ${repeat(31, (k) => `<circle cx="${((k * 91) % 163) - 81}" cy="${119 + ((k * 73) % 193)}" r="${(k % 3) * 0.5 + 0.6}" fill="#ffe4a1"/>`)}
      </g>
      <g stroke="#c59554" stroke-width="2.2" fill="none">
        <path d="M0 0V74M-48 70Q0 122 48 70M-33 61Q0 97 33 61M-45 73L0 23 45 73M-29 64L0 27 29 64"/>
        <circle cy="22" r="5" fill="#ecc974"/><path d="M0 92l5 9-5 9-5-9Z" fill="#faad56"/>
      </g>
      ${[-47, -31, 0, 31, 47].map((x) => `<g transform="translate(${x} ${x === 0 ? 73 : Math.abs(x) === 31 ? 51 : 60})"><circle class="md-fire" r="31" fill="url(#md-glow)"/><path d="M0 -11Q12 8 0 9Q-10 8 0 -11" fill="#ffedb7"/><path d="M-6 9h12" stroke="#db974b" stroke-width="4"/></g>`).join('')}
    </g>`;
  }
  const room = `<svg viewBox="0 0 900 446" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="md-sky" x2="0" y2="1"><stop stop-color="#101b35"/><stop offset=".46" stop-color="#344776"/><stop offset=".74" stop-color="#ba6a62"/><stop offset="1" stop-color="#ffbf68"/></linearGradient>
    <linearGradient id="md-beam" x2="0" y2="1"><stop stop-color="#ffc348" stop-opacity=".1"/><stop offset="1" stop-color="#ffc56e" stop-opacity=".4"/></linearGradient>
    <radialGradient id="md-glow"><stop stop-color="#ffe295" stop-opacity=".92"/><stop offset="1" stop-color="#ffb039" stop-opacity="0"/></radialGradient>
    <pattern id="md-wood" width="78" height="22" patternUnits="userSpaceOnUse"><path d="M0 0L39 11L78 0M0 11L39 22L78 11M39 11V22" fill="none" stroke="#c68c61" opacity=".34" stroke-width="1.2"/></pattern>
    <clipPath id="md-glass">${centers.map((x) => `<path transform="translate(${x} 0)" d="${arch}"/>`).join('')}</clipPath>
    <filter id="md-grain" x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".57" numOctaves="3" stitchTiles="stitch"/></filter>
  </defs>
  <rect width="900" height="446" fill="#141c2e"/>
  <path d="M0 326H900V446H0Z" fill="#633942"/><path d="M0 326H900V446H0Z" fill="url(#md-wood)"/>
  <path d="M0 300H900M0 320H900" stroke="#926045" stroke-width="3"/>
  ${row(() => `<path d="${arch}" stroke="#77503d" stroke-width="22"/><path d="${arch}" stroke="#19263d" stroke-width="17"/><path d="${arch}" stroke="#f1b366" stroke-width="4"/>`)}
  <g clip-path="url(#md-glass)">
    <rect width="900" height="292" fill="url(#md-sky)"/>
    ${repeat(135, (i) => `<circle cx="${(i * 77) % 901}" cy="${39 + ((i * 41) % 147)}" r="${(i % 3) * 0.55 + 0.4}" fill="#ffebc5"/>`)}
    <circle cx="817" cy="107" r="45" fill="url(#md-glow)" opacity=".42"/><circle cx="817" cy="107" r="21" fill="#ffeec5"/>
    <path d="M0 210L88 190L181 221L302 197L455 180L587 210L783 188L900 211V310H0Z" fill="#734351"/>
    ${repeat(27, (i) => `<g transform="translate(${i * 35} ${204 + ((i * 31) % 45)})"><path d="M0 0L15 -12H29L40 0V80H0Z" fill="#232644"/><path d="M8 10v7M17 10v7M26 10v7" stroke="#fbb65e" stroke-width="4"/></g>`)}
    <g transform="translate(494 102)">
      <path d="M-24 140V45H-20V20H-14L0 -13L14 20H20V45H24V140Z" fill="#18233c"/>
      <path d="M-19 21H20M-20 46H20M0 -20V-9" stroke="#edab64" stroke-width="2"/>
      ${repeat(5, (i) => `<path d="M${i * 7 - 14} 24v17" stroke="#e4a75b" stroke-width="3"/>`)}
      <circle cy="65" r="13" fill="#ffe3a2"/><path d="M0 55V65L8 69" fill="none" stroke="#192137" stroke-width="2.5"/>
    </g>
  </g>
  ${row(() => `<path d="M-117 150H117M-117 200H117M0 34V288M-86 71L0 150L86 71M-58 47V285M58 47V285" stroke="#131e35" stroke-width="6" fill="none"/><path d="M-133 290H133" stroke="#cb8958" stroke-width="5"/>`)}
  ${row(station)}
  <g class="md-gallery">${gallery}</g>
  ${closeup('CourseCompanion', studies)}${closeup('GitHub guide', branch)}
  ${exhibition.map(([title, ink, art]) => closeup(title, `<g transform="translate(249 214) scale(.9)">${art}</g>`).replace('fill="#183947"', 'fill="' + ink + '"')).join('')}
  <rect width="900" height="446" filter="url(#md-grain)" opacity=".15" style="mix-blend-mode:soft-light"/>
  </svg>`;
  panel.innerHTML = `
  <div class="rgd-night"><div class="md-spread">
    <figure><div class="md-room">
      <div class="md-stage">
        ${room}
        ${exhibits.map(([label], i) => `<button type="button" class="md-target" data-spot="${i}" aria-label="View student poster on ${label}" aria-expanded="false"><span aria-hidden="true">+</span></button>`).join('')}
        <button type="button" class="md-back" hidden aria-label="Return to the ballroom"><span aria-hidden="true">← Room</span></button>
      </div>
      <div class="md-actions" role="group" aria-label="Explore my roles at MDST">${stories.map(([label]) => `<button type="button">${label}</button>`).join('')}</div>
    </div>
    <figcaption><b>Fig. ${number}</b><span class="md-label"></span></figcaption></figure>
    <div><div class="md-copy" aria-live="polite" aria-atomic="true">${[...stories, ...exhibits].map(([, role, name, body], i) => `<div><div class="md-kicker">${role}</div><h4 class="md-name">${name}</h4>${i === 2 ? '<div class="md-counts"><span><strong>30+</strong> posters</span><span><strong>150</strong> attendees</span></div>' : ''}${body}</div>`).join('')}</div>
    </div>
  </div></div>`;
  const buttons = panel.querySelectorAll('.md-actions button');
  const sheets = panel.querySelectorAll('.md-sheet');
  const galleryNode = panel.querySelector('.md-gallery');
  const copy = panel.querySelectorAll('.md-copy>div');
  const targets = panel.querySelectorAll('.md-target');
  const back = panel.querySelector('.md-back');
  let showing = 2;
  function select(index) {
    const poster = index > 2;
    const prior = showing;
    showing = index;
    panel.querySelector('.md-label').textContent = [
      'CourseCompanion · Illustration',
      'GitHub guide · Illustration',
      'Michigan League Ballroom',
      'EEG · Illustration',
      'World Cup · Illustration',
    ][index];
    galleryNode.classList.toggle('away', index !== 2);
    sheets.forEach((el, i) => el.classList.toggle('on', [0, 1, 3, 4][i] === index));
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String((poster ? 2 : index) === i)));
    copy.forEach((node, i) => node.setAttribute('aria-hidden', String(i !== index)));
    back.hidden = !poster;
    targets.forEach((el, i) => {
      el.hidden = index !== 2;
      el.setAttribute('aria-expanded', String(index === i + 3));
    });
    if (poster) back.focus({ preventScroll: true });
    else if (prior > 2 && index === 2) targets[prior - 3].focus({ preventScroll: true });
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  targets.forEach((button, i) => button.addEventListener('click', () => select(i + 3)));
  back.addEventListener('click', () => select(2));
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && showing > 2) {
      e.preventDefault();
      select(2);
    }
  });
  select(2);
}
