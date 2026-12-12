import { projects, publications } from './config';

const roles = [
  {
    id: 'alexa',
    group: 'Engineering',
    date: 'May – Jul 2026',
    org: 'Amazon · Alexa AI',
    title: 'Software Development Engineering Intern',
    body: 'I built a React and FastAPI pipeline for adding evaluation metrics to an agent benchmarking platform. Teams could submit their own metrics and an agent wrote the JSON configuration. That cut setup time from 3–4 weeks to 1–2 days.',
  },
  {
    id: 'trinity',
    group: 'Engineering',
    date: 'Jan – Dec 2025',
    org: 'Trinity Health',
    title: 'Machine Learning Intern',
    body: 'I built models to audit billing compliance across more than $20M in annual recurring revenue. My pipelines reviewed millions of patient notes for potential coding errors.',
  },
  {
    id: 'protera',
    group: 'Engineering',
    date: 'Summers 2023 & 2024',
    org: 'Protera Health',
    title: 'Data Analyst · AI Automation Engineering Intern',
    body: 'I paired generative AI with Google Search in Python and processed over 1,000 records for outreach analysis.',
  },
  {
    id: 'mdst',
    group: 'Leadership',
    date: 'Aug 2024 – Present',
    org: 'Michigan Data Science Team',
    title: 'Project Lead · VP of Education · President',
    body: 'As MDST president, I helped organize Data Science Night with the Michigan Institute for Data and AI in Society. Master’s students and our project teams presented over 30 posters to 150 attendees.',
  },
  {
    id: 'b4p',
    group: 'Leadership',
    date: 'Dec 2024 – Present',
    org: 'Blueprints for Pangaea',
    title: 'Vice President of Technology',
    body: 'I led the five-person team that built our inventory app and worked with MDST students on a pricing tool. Our 12 chapters redistribute over $1 million in medical supplies each year.',
  },
];

const papers = publications.flatMap((group) => group.items);
const selected = papers
  .flatMap((item) => (item.cv ? [{ ...item, cv: item.cv }] : []))
  .sort((a, b) => a.cv.order - b.cv.order);

// Keep the project references available in the static version of each entry.
export function ProjectLink({ index }: { index: number }) {
  const { link, title } = projects[index];
  return <a href={link}>{title}</a>;
}

export function RelatedTalks() {
  return (
    <ul>
      {papers
        .filter((p) => !p.cv)
        .map(({ title, href, venue }) => (
          <li key={title}>
            {href ? <a href={href}>{title}</a> : title} · {venue}
          </li>
        ))}
    </ul>
  );
}

export function Roles() {
  return (
    <div id="roles">
      {roles.map((r) => (
        <details key={r.id} id={r.id} data-cv="" data-group={r.group}>
          <summary>
            <span>{r.date}</span>
            <div>
              <h3>{r.org}</h3>
              <p>{r.title}</p>
            </div>
          </summary>
          <div>
            {r.body}
            {r.id === 'mdst' && (
              <>
                {' '}
                <ProjectLink index={2} />
              </>
            )}
            {r.id === 'b4p' && (
              <>
                {' '}
                <ProjectLink index={3} />
              </>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}

export function Publications() {
  return (
    <div id="papers">
      {selected.map(({ cv, title, href }) => (
        <article key={title} data-type={cv.category}>
          <div className="year">{cv.date}</div>
          <div>
            <h3>{href ? <a href={href}>{title} ↗</a> : title}</h3>
            <p>{cv.venue}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
