import { mountAppearance } from './appearance';
import { mountMDST } from './ballroom';
import { mountBlueprints } from './blueprints';
import { film, code, auc, moon, papersFound, audit, summer, tomato } from './illustrations';
import './ballroom.css';
import './blueprints.css';

const all = (selector) => [...document.querySelectorAll(selector)];
const go = (id, label) => '<a class="follow" href="#' + id + '" data-go="' + id + '">' + label + '</a>';
const data = {
  radiology: {
    title: 'How we evaluate a draft report',
    body: 'We compared model architectures including UniRG-CXR and MedGemma. I built reinforcement learning environments that reward models for following the report format, describing the image correctly and matching the radiologist’s findings.',
    labels: ['Model draft', 'Corrected draft'],
    answers: [cxr(false), cxr(true)],
    alt: 'Simulated chest X-ray with a small spot on the patient’s left, the side marked L.',
    caption: 'Simulated chest film',
    draw: film,
    reference:
      '<div class="reference"><small>Example radiologist’s report</small><p>“A small opacity in the left lung.”</p></div>',
    more: go('alexa', 'How I built evaluation tools at Alexa'),
  },
  onco: {
    title: 'Would automating chart review change the prediction?',
    body: 'I used supervised fine-tuning to teach a 3-billion-parameter language model to extract clinical details from patient records. We combined those details with imaging to predict five-year survival after bladder cancer surgery.',
    labels: ['By hand', 'With the model'],
    answers: [
      '<strong>0.89 AUC</strong> was our benchmark. People read the charts and recorded the clinical details that went into the survival model.',
      '<strong>0.89 AUC again.</strong> The language model extracted the details with 96% accuracy. Using those details left the survival model’s AUC unchanged.',
    ],
    alt: 'Two aligned bars end at 0.89 AUC. The survival model achieved the same result with manually extracted data and model-extracted data.',
    caption: 'Five-year survival · AUC',
    draw: auc,
    more: '<a class="follow" href="https://doi.org/10.1117/12.3087747">Read the SPIE paper</a>',
  },
  reviews: {
    title: 'The top two models reached an AUC of 0.942.',
    body: 'We tested how well 10 language models could identify studies for a systematic review in hand surgery.',
    labels: ['All articles', 'Eligible studies', 'Flagged papers'],
    answers: [
      'Human reviewers and each model independently screened the same <strong>3,293 titles and abstracts</strong>.',
      'The reviewers found <strong>18 eligible studies</strong>. Each of the two top models identified 16 and missed 2.',
      'Each top model flagged <strong>29 papers</strong> for review. Of those, 16 met the criteria and 13 didn’t.',
    ],
    alt: 'All 3,293 articles, the 18 eligible studies and the 29 papers flagged by each top model. Each model found 16 eligible studies.',
    captions: ['All articles screened', 'Human reviewers', 'Each top model'],
    draw: papersFound,
    more: '<div class="publicationNote">Under review · JBJS Open Access</div>',
  },
  sleep: {
    title: 'Before the chest X-rays, there was sleep.',
    body: 'From 2023 to 2024, I worked in the Aton Lab at Michigan. I collected and analyzed data from mice to study how sleep helps memories stick.',
    caption: 'Sleep & memory',
    alt: 'A stippled crescent moon above a dark stand of trees.',
    draw: moon,
    more: go('kitchen', 'Elsewhere in Ann Arbor'),
  },
  alexa: {
    title: 'Adding a metric to Alexa’s benchmark',
    body: 'I built a self-service form with React and FastAPI. An agent used the team’s answers to write the JSON configuration and add the new evaluation metric to Alexa’s benchmark.',
    labels: ['Before', 'Self-service'],
    answers: [
      '<strong>3–4 weeks.</strong> Teams went back and forth to clarify what the metric should measure and how to calculate it.',
      '<strong>1–2 days.</strong> The form asked those questions up front, so teams could provide everything the agent needed in one pass.',
    ],
    alt: 'The configuration for one metric went from 133 lines of SQL to 11 lines of JSON.',
    caption: 'Configuration for one metric',
    draw: code,
    more: go('mdst', 'Leading a student team at Michigan'),
  },
  trinity: {
    title: 'Does the bill match the visit?',
    body: 'At Trinity Health, I built models to check whether the CPT codes on a bill matched the care described in the visit note. I tested the models with clinicians and finance staff. The audits covered millions of notes and over $20 million in annual primary care revenue.',
    labels: ['Visit note', 'Check the bill'],
    answers: [
      '<strong>In this example, the visit happened by video.</strong> Check the bill to see if the two records agree.',
      '<strong>The bill says “in person.”</strong> That’s a mismatch I’d flag for a reviewer to check.',
    ],
    alt: 'An illustrated visit note and a billing record for the same fictional appointment. One says video, the other says in person.',
    caption: 'Illustrative records',
    draw: audit,
  },
  protera: {
    title: 'Two summers at Protera.',
    body: 'I spent my first summer at a musculoskeletal care startup working with patient education videos. A year later, I came back to build software for the outreach team.',
    labels: ['2023 · Editing', '2024 · Automation'],
    answers: [
      'I edited exercise demonstrations and nutrition videos. I also wrote VBA scripts to keep our reporting spreadsheets up to date.',
      'I built a Python tool that paired Google Search with a language model to summarize and categorize <strong>over 1,000 records</strong> for outreach.',
    ],
    alt: 'Illustrations of an exercise video timeline and search results organized into records.',
    captions: ['Exercise video · Illustration', 'Outreach · Illustration'],
    draw: summer,
  },
  kitchen: {
    title: 'A shift in the kitchen.',
    body: 'At the Robert J. Delonis Center in Ann Arbor, I help cook hot meals, serve guests and clean up afterward.',
    caption: 'Community kitchen',
    alt: 'A ripe tomato drawn in vermilion dots with a green stem.',
    draw: tomato,
  },
};
function cxr(ok) {
  const side = ok ? 'left' : 'right';
  return (
    '<div class="draft"><div><strong>Findings</strong> A small spot in the <em>' +
    side +
    '</em> lung.</div><div><strong>Impression</strong> A single lung opacity.</div></div>' +
    '<div class="check pass"><strong>Structure</strong><span>Includes findings and impression.</span></div>' +
    '<div class="check ' +
    (ok ? 'pass' : 'miss') +
    '"><strong>Correctness</strong><span>' +
    (ok ? 'The side matches the circled spot.' : 'The spot is on the patient’s left, marked L.') +
    '</span></div>' +
    '<div class="check ' +
    (ok ? 'pass' : 'miss') +
    '"><strong>Concordance</strong><span>' +
    (ok
      ? 'Both reports describe the same finding.'
      : 'The model says “right.” The radiologist says “left.”') +
    '</span></div>'
  );
}

export function enhanceCV() {
  mountAppearance();
  document.querySelectorAll('#publications button').forEach(
    (btn) =>
      (btn.onclick = () => {
        document
          .querySelectorAll('#publications button')
          .forEach((b) => b.setAttribute('aria-pressed', b === btn));
        document
          .querySelectorAll('#papers article')
          .forEach((a) => (a.hidden = btn.textContent !== 'All' && a.dataset.type !== btn.textContent));
      }),
  );
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let lowMotion = motion.matches;
  motion.addEventListener('change', () => {
    lowMotion = motion.matches;
  });
  let n = 1;
  const rows = all('details[data-cv]');
  rows.forEach((row) => {
    const { id } = row,
      d = data[id];
    row.dataset.special = '';
    row.dataset.state = 0;
    const panel = row.lastElementChild;
    row.querySelector('summary').addEventListener('click', () =>
      requestAnimationFrame(() => {
        if (!row.open) return;
        const rect = row.getBoundingClientRect();
        if (rect.top > innerHeight * 0.42 && rect.bottom > innerHeight)
          row.scrollIntoView({ behavior: lowMotion ? 'instant' : 'smooth', block: 'start' });
      }),
    );
    if (id === 'b4p' || id === 'mdst') {
      panel.className = 'project-entry';
      const number = String(++n).padStart(2, '0');
      if (id === 'b4p') mountBlueprints(panel, number);
      else mountMDST(panel, number);
      return;
    }
    panel.className = 'spread';
    const stack = (values, classes, live = '') =>
      '<div class="switch-stack ' +
      classes +
      '" ' +
      live +
      '>' +
      values.map((x, k) => '<div aria-hidden="' + (k !== 0) + '">' + x + '</div>').join('') +
      '</div>';
    const media = '<canvas role="img" width="1200" height="760" aria-label="' + d.alt + '"></canvas>';
    const caption = d.captions ? stack(d.captions, 'legend') : '<span>' + d.caption + '</span>';
    const choices = d.labels
      ? '<div class="choices" role="group" aria-label="' +
        row.querySelector('h3').textContent +
        '">' +
        d.labels
          .map((t, k) => '<button type="button" aria-pressed="' + (k === 0) + '">' + t + '</button>')
          .join('') +
        '</div>' +
        stack(d.answers, 'response', 'aria-live="polite" aria-atomic="true"')
      : '';
    panel.innerHTML =
      '<figure><div class="plate">' +
      media +
      (id === 'radiology' ? '<span class="pin"></span>' : '') +
      '</div><figcaption><b>Fig. ' +
      String(++n).padStart(2, '0') +
      '</b>' +
      caption +
      '</figcaption>' +
      (d.reference || '') +
      '</figure><div class="copy"><h4>' +
      d.title +
      '</h4><p>' +
      d.body +
      '</p>' +
      choices +
      (d.more || '') +
      '</div>';
    const cv = panel.querySelector('canvas'),
      buttons = [...panel.querySelectorAll('.choices button')],
      states = [...panel.querySelectorAll('.switch-stack')];
    let painted = false,
      progress = id === 'reviews' ? [1, 0, 0] : 0,
      raf;
    function paint(t) {
      if (!cv) return;
      const c = cv.getContext('2d');
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.clearRect(0, 0, 600, 380);
      c.save();
      d.draw(c, t);
      c.restore();
      painted = true;
    }
    function select(k) {
      row.dataset.state = k;
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', k === j));
      states.forEach((group) =>
        [...group.children].forEach((item, j) => item.setAttribute('aria-hidden', String(j !== k))),
      );
      cancelAnimationFrame(raf);
      if (id === 'radiology') return;
      const target = id === 'reviews' ? [0, 1, 2].map((i) => Number(i === k)) : k;
      if (lowMotion || id === 'protera') {
        progress = target;
        paint(progress);
        return;
      }
      const start = performance.now(),
        base = progress;
      function step(now) {
        const t = Math.max(0, Math.min(1, (now - start) / 620)),
          ease = t * t * (3 - 2 * t);
        const mix = (x, y) => x + (y - x) * ease;
        progress = Array.isArray(base) ? base.map((x, i) => mix(x, target[i])) : mix(base, target);
        paint(progress);
        if (t < 1) raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }
    buttons.forEach((b, k) => b.addEventListener('click', () => select(k)));
    if (row.open) paint(progress);
    row.addEventListener('toggle', () => {
      if (row.open && !painted) paint(progress);
    });
  });
  const jobs = all('.jobs button');
  function filter(k) {
    jobs.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    all('#roles details').forEach((r) => (r.hidden = k !== 0 && r.dataset.group !== jobs[k].textContent));
  }
  jobs.forEach((b, i) => (b.onclick = () => filter(i)));
  function reveal(id, animate) {
    const target = Object.hasOwn(oldLinks, id) ? oldLinks[id] : id;
    const r = document.getElementById(target);
    if (r && target !== id && !r.matches('details')) {
      r.scrollIntoView();
      return;
    }
    if (!r || !r.matches('details')) return;
    if (r.hidden) filter(0);
    r.open = true;
    r.querySelector('summary').focus({ preventScroll: true });
    requestAnimationFrame(() =>
      r.scrollIntoView({ behavior: animate && !lowMotion ? 'smooth' : 'instant', block: 'start' }),
    );
  }
  all('a[data-go]').forEach(
    (a) =>
      (a.onclick = (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        reveal(a.dataset.go, true);
      }),
  );
  // URLs shared before the interactive CV still open the corresponding entry.
  const oldLinks = {
    'project-fine-tuning-a-3b-clinical-llm': 'onco',
    'project-screening-papers-for-systematic-reviews': 'reviews',
    'project-subtype-first-breast-cancer-classification': 'mdst',
    'project-automated-item-pricing': 'b4p',
    'project-medical-supply-cataloging-from-photos': 'b4p',
    'project-medical-supply-inventory-automation': 'b4p',
    projects: 'research',
    work: 'research',
    honours: 'about',
  };
  window.addEventListener('hashchange', () => reveal(location.hash.slice(1), false));
  if (location.hash) reveal(location.hash.slice(1), false);
}
