export function mountBlueprints(panel, number) {
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const groups = [
    ['Verified', 2601, '#195458', 'Once a volunteer confirms a price, a new search can’t overwrite it.'],
    [
      'Estimated',
      1329,
      '#884f12',
      'If we can’t find an exact match, we can estimate the price using the median of verified prices in that category.',
    ],
    [
      'For review',
      1227,
      '#b83317',
      'We put the 228 flagged records worth $100 or more first in the review queue.',
    ],
  ];
  const scenes = [
    [
      'Inventory',
      'A volunteer takes a photo and enters the quantity. The app fills in the product name and manufacturer, and the volunteer checks both on their phone.',
      'A carton of 50 pairs of forceps in a camera viewfinder.',
    ],
    [
      'Pricing',
      'Our test data listed one pair of forceps at <strong>$199</strong>. That was the price for a case of 50. We corrected the reference price to <strong>$3.98 per pair</strong>.',
      'Fifty pairs of forceps cost $199 per case. One pair costs $3.98 in this example.',
    ],
    [
      'The Hub',
      'I helped build the Blueprints Hub, where volunteers check flagged prices against supplier listings.',
      'Pricing status for 5,157 inventory records on December 2, 2026.',
    ],
  ];
  // One short, round-capped stroke per record. Stack vertically so the
  // three ink blocks retain their relative areas even at phone sizes.
  function columns(count, offset) {
    let pieces = '';
    for (let j = 0; j < Math.ceil(count / 51); j++) {
      const col = offset + j;
      const dx = (((col * 47 + 27) % 103) - col) * 5;
      let path = '';
      for (let r = 0; r < Math.min(51, count - 51 * j); r++)
        path += 'M' + (151 + col * 5) + ' ' + (77 + r * 5) + 'h.1';
      pieces += '<path style="--slide:' + dx + 'px" d="' + path + '"/>';
    }
    return pieces;
  }

  // A single drawing is shared by the carton and the fifty units below.
  const steel = `<defs>
    <linearGradient id="bp-steel" x2="0" y2="1">
      <stop stop-color="#f8f6df"/><stop offset=".1" stop-color="#c2d5cc"/><stop offset=".23" stop-color="#4b7072"/><stop offset=".41" stop-color="#aac0b7"/><stop offset=".57" stop-color="#ffffed"/><stop offset=".7" stop-color="#bfccc2"/><stop offset=".84" stop-color="#486068"/><stop offset="1" stop-color="#f5e9c6"/>
    </linearGradient>
    <linearGradient id="bp-rings" x1=".15" y1=".08" x2=".75" y2=".95">
      <stop stop-color="#17393f"/><stop offset=".08" stop-color="#c4d6ca"/><stop offset=".2" stop-color="#fffce6"/><stop offset=".32" stop-color="#819d9e"/><stop offset=".45" stop-color="#244c50"/><stop offset=".5" stop-color="#4b7376"/><stop offset=".58" stop-color="#becfc2"/><stop offset=".85" stop-color="#f6f4e4"/><stop offset="1" stop-color="#375959"/>
    </linearGradient>
    <linearGradient id="bp-window" x2=".85" y2=".6">
      <stop stop-color="#d4d7c5"/><stop offset=".38" stop-color="#f5f0d9"/><stop offset="1" stop-color="#ece2c9"/>
    </linearGradient>
    <linearGradient id="bp-twill" x2="1" y2="1">
      <stop stop-color="#183c42"/><stop offset=".41" stop-color="#275b5a"/><stop offset="1" stop-color="#11383d"/>
    </linearGradient>
    <pattern id="bp-wove" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(14)">
      <path d="M0 .7H5M0 3.2H5" stroke="#b2d4be" stroke-width=".75"/>
      <path d="M.8 0V5M3.3 0V5" stroke="#18333d" stroke-width="1.2"/>
    </pattern>
    <pattern id="bp-hatch" patternUnits="userSpaceOnUse" width="5" height="6" patternTransform="rotate(33)">
      <path d="M1 0V6" stroke="#243639" stroke-width="1" fill="none" opacity=".43"/>
    </pattern>
    <pattern id="bp-specks" patternUnits="userSpaceOnUse" width="51" height="49">
      ${repeat(38, (i) => `<circle cx="${(i * 67 + i * i) % 51}" cy="${(i * 13 + i * i * 2) % 49}" r="${(i % 3) * 0.32 + 0.27}" fill="${i % 2 ? '#184647' : '#fffae0'}"/>`)}
    </pattern>
    <g id="bp-handle" stroke-linecap="round" stroke-linejoin="round" stroke="#1c3537">
      <g transform="rotate(8 53 -44)">
        <ellipse cx="53" cy="-44" rx="46" ry="37" fill="none" stroke-width="16"/>
        <ellipse cx="53" cy="-44" rx="46" ry="37" fill="none" stroke="url(#bp-rings)" stroke-width="12"/>
        <ellipse cx="53" cy="-44" rx="40" ry="31" fill="none" stroke="#698989" stroke-width="2.2"/>
        <path d="M5 -49A48 38 0 0 1 79 -76M39 -17Q76 -9 91 -35" fill="none" stroke="#fafbe9" stroke-width="2.8"/>
        <path d="M16 -49Q23 -84 69 -72M88 -14Q39 12 6 -24" fill="none" stroke-width="1.5"/>
      </g>
      <path d="M94 -52Q102 -45 119 -42L309 -12Q325 -10 340 -10L342 5Q316 1 290 -4L120 -29L115 -13H100L102 -27Q97 -30 90 -29L86 -34Q94 -40 94 -52Z" fill="url(#bp-rings)" stroke-width="2.5"/>
      <path d="M96 -48L308 -12L333 -9L320 -5L119 -35Q105 -39 92 -37Z" fill="url(#bp-steel)" stroke-width="1.6"/>
      <path d="M104 -43L283 -13M107 -37L246 -15" stroke="#f8f8ea" stroke-width="1.65" fill="none"/>
      <path d="M100 -31L114 -29L116 -17L100 -14Z" fill="url(#bp-steel)" stroke-width="1.8"/>
      <path d="M102 -21L116 -19L116 -6L112 -5L112 4H108L108 11H103Z" fill="#99adaa" stroke-width="2"/>
      ${repeat(4, (i) => `<path d="M104 ${-16 + i * 6}h9" stroke-width="1.4"/>`)}
    </g>
    <g id="bp-forceps" stroke-linecap="round" stroke-linejoin="round" stroke="#183634">
      <use href="#bp-handle"/><use href="#bp-handle" transform="scale(1,-1)"/>
      <path d="M299 -10C317 -8 324 -12 345 -12L403 -12Q478 -10 540 -48Q545 -48 544 -42Q480 3 399 3H344L303 6Z" stroke-width="2.6" fill="url(#bp-rings)"/>
      <path d="M300 8L344 0L404 1Q479 1 544 -39L548 -33Q490 10 405 12L345 13Q325 14 300 8Z" fill="url(#bp-steel)" stroke-width="2.7"/>
      <path d="M347 -7L401 -7Q485 -5 540 -44M356 8L404 7Q473 6 531 -29" fill="none" stroke="#ffffea" stroke-width="2.2"/>
      ${repeat(42, (i) => `<path d="M${387 + i * 3.4} ${-4 - Math.pow(i / 41, 2.35) * 28}l2 7" stroke="#284849" stroke-width="1.2"/>`)}
      <path d="M305 -11Q331 -17 349 -10L352 9Q332 17 304 10Z" fill="url(#bp-rings)" stroke-width="2.5"/>
      <circle cx="329" r="9" fill="url(#bp-steel)" stroke-width="1.9"/>
      <circle cx="329" r="4.4" fill="#9db1b0" stroke-width="1.4"/>
      <path d="M325 4l8 -8M308 -8L318 8" stroke-width="1.8"/>
    </g>
    <g id="bp-icon" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="8" cy="9" rx="6" ry="6.8"/><ellipse cx="8" cy="23.5" rx="6" ry="6.8"/>
      <path d="M14 8L50 15.8Q78 18 88 9L90 12Q77 19 50 18L14 24M18 11V22"/>
    </g>
  </defs>`;
  const barcode = repeat(
    38,
    (i) => `<path d="M${i * 4} 0v27" stroke-width="${i % 5 === 0 ? 3.6 : (i % 3) + 1}"/>`,
  );
  const packageDrawing = `
    <path d="M0 0H720V432H0Z" fill="url(#bp-twill)"/>
    <path d="M0 0H720V432H0Z" fill="url(#bp-wove)" opacity=".29"/>
    <path d="M-55 152L721 -2L755 201L49 525Z" fill="#2f6660" opacity=".39"/>
    <path d="M-5 110L542 -5M-5 115L559 -5M248 437L732 338M262 439L735 344" stroke="#173f44" stroke-width="3"/>
    <path d="M-5 118L573 -5M273 439L735 347" stroke="#74917d" stroke-dasharray="7 6" stroke-width="2"/>
    <g class="bp-carton" transform="translate(66 107) rotate(-10)">
      <path d="M4 27H581L588 360H6Z" fill="#0c282c" opacity=".48"/>
      <path d="M-3 1H552L570 32V315H10L-3 287Z" fill="#b7aa8e" stroke="#172c32" stroke-width="2.6"/>
      <path d="M-3 280H552L570 315H10Z" fill="#c2b697" stroke="#5d6758" stroke-width="1.6"/>
      <path d="M-3 280H552L570 315H10Z" fill="url(#bp-hatch)"/>
      <path d="M551 0L571 30V315L551 286Z" fill="#827c65"/>
      <path d="M-3 0H552V286H-3Z" fill="url(#bp-window)" stroke="#193938" stroke-width="2.8"/>
      <path d="M-1 12H551V90H-1Z" fill="#145252"/>
      <path d="M1 90H551V96H1Z" fill="#b73619"/>
      <path d="M370 12H551V90H370Z" fill="#b7371e"/>
      <g fill="#fff4dc">
        <text x="24" y="68" font-family="Georgia,serif" letter-spacing="1" font-size="54">FORCEPS</text>
        <text x="394" y="68" font-family="Georgia,serif" font-size="53">50</text>
        <text x="457" y="60" font-family="monospace" font-size="22">/ CASE</text>
      </g>
      <path d="M26 233H525M26 274H525" stroke="#786e5e" stroke-width="1.2"/>
      <g transform="translate(373 240)" stroke="#324648">${barcode}</g>
      <text x="30" y="261" font-family="monospace" font-size="21" letter-spacing="1.8" fill="#214645">ROCH-PEAN</text>
      <path d="M2 0H551V286H2Z" fill="url(#bp-specks)" opacity=".24"/>
      <g transform="translate(12 165) scale(.67)"><use href="#bp-forceps"/></g>
      <g transform="translate(397 124)" stroke="#195458" fill="none" stroke-width="2.6">
        <rect width="119" height="88" rx="3"/>
        ${repeat(5, (i) => `<path d="M14 ${16 + i * 14}H105" stroke-dasharray="5.7 3.6" stroke-width="6.8"/>`)}
      </g>
      <path class="bp-scan" d="M-1 9H550" stroke="#ffad65" stroke-width="4" fill="none"/>
      <path d="M-2 2H549" stroke="#fffef1" stroke-width="2" fill="none"/>
    </g>
    <path d="M29 79V29H79M641 29H691V79M29 353V403H79M641 403H691V353" stroke="#ffedc9" stroke-width="3.3" fill="none"/>
    <rect width="720" height="432" fill="url(#bp-specks)" opacity=".14"/>`;
  // Each row has five pairs. One stays red while the other 49 fade back.
  const unitDrawing = `
    <path d="M0 0H720V432H0Z" fill="#f0e8d3"/>
    <path d="M0 0H720V432H0Z" fill="url(#bp-specks)" opacity=".18"/>
    <g transform="translate(23 21)">
      <path d="M0 0H674M0 390H674M395 0V390" stroke="#7a7e6b" stroke-width="1.25"/>
      <g font-family="monospace" font-size="20" letter-spacing=".9" fill="#274644">
        <text x="12" y="34">CASE OF 50</text>
        <text x="414" y="34" fill="#ac3216">ONE PAIR</text>
      </g>
      <g font-family="Georgia,serif" font-size="71">
        <text x="6" y="107" fill="#164f50">$199</text>
        <text x="409" y="107" fill="#ae3117">$3.98</text>
      </g>
      <path d="M0 124H674" stroke="#7a7e6b" stroke-width="1.25"/>
      ${repeat(
        50,
        (i) => `<g transform="translate(${12 + (i % 5) * 74} ${137 + Math.floor(i / 5) * 24.5}) scale(.7)">
        <use class="bp-unit" href="#bp-icon" style="--order:${i};color:${i === 4 ? '#b33516' : '#195458'}"/>
      </g>`,
      )}
      <g class="bp-pair">
        <g transform="translate(446 331) rotate(-36) scale(.46)">
          <use href="#bp-forceps"/>
        </g>

      </g>
    </g>`;

  const tagDrawing = `<svg x="0" y="0" width="720" height="346" viewBox="0 0 704 391" overflow="visible">
            <defs>
          <pattern id="rgdKraft" width="17" height="23" patternUnits="userSpaceOnUse">
            <rect width="17" height="23" fill="#eddfbd"/>
            <path stroke="#86663d" opacity=".13" d="M2 4l3 1M9 16h1M14 10l2 -1M0 20l3 -2"/>
          </pattern>
        </defs>
        <g transform="rotate(-2 360 191)">
          <path d="M69 94L126 29H685V370H126L69 308Z" fill="#543f21" opacity=".15"/>
          <path d="M64 87L121 22H680V363H121L64 301Z" fill="url(#rgdKraft)" stroke="#b69d75"/>
          <path d="M134 35V350" stroke-dasharray="4 4" stroke="#856f52"/>
          <circle cx="99" cy="194" r="24" fill="#b99556"/>
          <circle cx="99" cy="194" r="13" fill="var(--bp-bg)" stroke="#836d4d" stroke-width="4"/>
          <path d="M-208 -18C40 103 118 175 100 195C77 220 -50 174 -210 363" fill="none" stroke="#8f3117" stroke-width="8"/>
          <path d="M-208 -18C40 103 118 175 100 195C77 220 -50 174 -210 363" fill="none" stroke="#dc734f" stroke-width="5" stroke-dasharray="3 3"/>
          <g fill="#3e382b" font-family="monospace" font-size="20" letter-spacing="1">
            <text x="151" y="55">5,157 RECORDS</text>
            <text x="659" y="55" text-anchor="end">DEC 2, 2026</text>
          </g>
          <path d="M151 65H661M151 339H661" stroke="#79694c"/>
          ${groups.map(([, count, color], i) => `<g class="bp-mark bp-lit" stroke="${color}" stroke-width="3.7" stroke-linecap="round" fill="none">${columns(count, [0, 51, 78][i])}</g>`).join('')}
          ${[148, 403, 538].map((x, i) => `<rect class="bp-hit" x="${x}" y="69" width="${[255, 135, 125][i]}" height="266" fill="transparent"/>`).join('')}
        </g>

  </svg>`;
  panel.innerHTML = `
    <div class="rgd-stock"><div class="bp-layout">
      <div class="copy">
        <div class="bp-intro"><h4>I used to check inventory by hand.</h4>
        <p>I led the five-person team that built our inventory app and worked with MDST students on a pricing tool. Our 12 chapters redistribute over $1 million in medical supplies each year.</p></div>
        <div class="choices" role="group" aria-label="How volunteers handle donated supplies">${scenes.map(([name]) => `<button type="button">${name}</button>`).join('')}</div>
        <div class="bp-answers switch-stack response" aria-live="polite" aria-atomic="true">${scenes.map(([, copy], i) => `<div>${copy}${i === 2 ? ` <span class="switch-stack bp-extra">${groups.map(([, , , text]) => `<span>${text}</span>`).join('')}</span>` : ''}</div>`).join('')}</div>
      </div>
      <figure>
        <div class="bp-stage">
          <svg viewBox="0 0 720 432" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
            ${steel}
            ${[packageDrawing, unitDrawing, tagDrawing].map((art, i) => `<g class="bp-layer" aria-hidden="${i !== 0}">${art}</g>`).join('')}
          </svg>
          <div class="bp-ink" role="group" aria-label="Pricing status for December 2, 2026" hidden>${groups.map(([label, count, color]) => `<button type="button" style="--ink-tone:${color}"><span>${count.toLocaleString('en-US')}</span>${label}</button>`).join('')}</div>
        </div>
        <figcaption><b>Fig. ${number}</b><span class="bp-key"></span></figcaption>
      </figure>
    </div></div>`;
  const buttons = panel.querySelectorAll('.choices button');
  const stage = panel.querySelector('.bp-stage');
  const drawing = panel.querySelector('.bp-stage svg');
  const responses = panel.querySelectorAll('.bp-answers>div');
  const layers = panel.querySelectorAll('.bp-layer');
  const legend = panel.querySelector('.bp-ink');
  const controls = panel.querySelectorAll('.bp-ink button');
  const marks = panel.querySelectorAll('.bp-mark');
  const extras = panel.querySelectorAll('.bp-extra>span');
  function focusGroup(index) {
    controls.forEach((el, i) => {
      el.setAttribute('aria-pressed', String(i === index));
      marks[i].classList.toggle('bp-lit', i === index);
      extras[i].setAttribute('aria-hidden', String(i !== index));
    });
  }
  function select(index) {
    legend.hidden = index !== 2;
    buttons.forEach((el, i) => {
      el.setAttribute('aria-pressed', String(i === index));
      layers[i].setAttribute('aria-hidden', String(i !== index));
      responses[i].setAttribute('aria-hidden', String(i !== index));
    });
    drawing.setAttribute('viewBox', index === 2 ? '0 0 720 346' : '0 0 720 432');
    drawing.setAttribute('aria-label', scenes[index][2]);
    drawing.setAttribute('role', 'img');
    drawing.removeAttribute('aria-hidden');
    stage.dataset.scene = index;
    panel.querySelector('.bp-key').textContent = [
      'Label photo · Illustration',
      'Unit price · Example',
      'Pricing review · Dec 2, 2026',
    ][index];
  }
  buttons.forEach((el, i) => el.addEventListener('click', () => select(i)));
  controls.forEach((el, i) => el.addEventListener('click', () => focusGroup(i)));
  panel.querySelectorAll('.bp-hit').forEach((el, i) => el.addEventListener('click', () => focusGroup(i)));
  focusGroup(2);
  select(0);
}
