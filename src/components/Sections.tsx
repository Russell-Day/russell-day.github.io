import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { Check, Copy, Plus, X } from '@phosphor-icons/react';
import { bibtex } from './bibtex';
import { honours, projects, publications, siteConfig } from './config';
import { authorParts, isExternal, linkKind, shortAuthors, tidy } from './content';
import { announce, holdLight, useCopy } from './hooks';
import type { Project, Publication } from './types';

/** Opens off-site links and files in a new tab; in-page links stay. */
function out(href: string) {
  return isExternal(href) || /\.pdf$/i.test(href) ? { target: '_blank', rel: 'noreferrer' } : {};
}

/** A link whose destination (DOI, Abstract, PDF, Website) is part of the link. */
function Dest({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a className="dest" href={href} {...out(href)}>
      <span className="dest-in">
        <span className="dest-text">{children}</span> <span className="kind">{linkKind(href)}</span>
      </span>
    </a>
  );
}

function Authors({ authors }: { authors: string }) {
  if (!authors.trim()) return null;
  const shown = tidy(shortAuthors(authors));
  return (
    <p className="sub">
      {authorParts(shown).map((part, i) =>
        part.self ? <strong key={i}>{part.text}</strong> : <span key={i}>{part.text}</span>,
      )}
    </p>
  );
}

/** An anchor id for a project, so a publication can point at it. */
const projectId = (p: Project) => `project-${p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

/** The project whose own citations name this publication, if any. */
const relatedProject = (item: Publication) => projects.find((p) => p.citations?.some((c) => c.includes(item.title)));

/** The citation with the full exact author list, in author (year) order. */
function citation(item: Publication) {
  const url = item.href ? new URL(item.href, 'https://russellday.dev').href : '';
  const venue = tidy(item.venue);
  return `${tidy(item.authors)} (${item.year}). ${tidy(item.title)}. ${venue}${/\.$/.test(venue) ? '' : '.'}${url ? ` ${url}` : ''}`;
}

/** Clipboard text: plain spaces and ASCII hyphens, no invisible joiners. */
const plain = (text: string) => text.replace(/\u2060/g, '').replace(/\u00a0/g, ' ').replace(/\u2011/g, '-');

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Opens a project's details, brings it to the middle of the screen and lights it. */
function showProject(id: string, behavior: ScrollBehavior) {
  const el = document.getElementById(id);
  if (!el?.matches('.project')) return null;
  const details = el.querySelector('details');
  if (details) details.open = true;
  el.scrollIntoView({ block: 'center', behavior });
  holdLight(el, behavior === 'smooth');
  return el;
}

/** Focuses the project's primary interactive control (or the project container). */
function focusProject(el: HTMLElement | null) {
  if (!el) return;
  const target = el.querySelector<HTMLElement>('summary, .project-links a, .org-link') ?? el;
  target.focus({ preventScroll: true });
}

/**
 * Related project: a real history step, so Back returns to the paper. The
 * paper's entry remembers the scroll position and which link was followed.
 */
function openProject(e: MouseEvent<HTMLAnchorElement>, id: string) {
  if (!document.getElementById(id)) return;
  // Let Ctrl/Cmd/Shift-click and middle-click open a new tab or window.
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const state = { ...(history.state ?? {}) } as { project?: string };
  delete state.project;
  history.replaceState({ ...state, back: { y: window.scrollY, from: e.currentTarget.id } }, '');
  history.pushState({ project: id }, '', `#${id}`);
  focusProject(showProject(id, still() ? 'instant' : 'smooth'));
}

/** Input that means the reader has taken over the scroll position. */
const TAKE_OVER = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/**
 * Back and Forward between a paper and its project, and an address with a
 * #fragment opened cold (a shared #project-… link, or #projects).
 */
function useHistoryAndHash() {
  useEffect(() => {
    let frame = 0;
    const onPop = (e: PopStateEvent) => {
      const s = e.state as { back?: { y: number; from: string }; project?: string } | null;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (s?.project) {
          focusProject(showProject(s.project, 'instant'));
        } else if (s?.back) {
          window.scrollTo({ top: s.back.y, behavior: 'instant' });
          const from = document.getElementById(s.back.from);
          from?.focus({ preventScroll: true });
          holdLight(from?.closest<HTMLElement>('[data-entry]') ?? null);
        }
      });
    };
    window.addEventListener('popstate', onPop);

    let id = '';
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      // A malformed shared link: just open the page at the top.
    }
    let ro: ResizeObserver | null = null;
    let timer = 0;
    const stop = () => {
      ro?.disconnect();
      ro = null;
      window.clearTimeout(timer);
      for (const type of TAKE_OVER) window.removeEventListener(type, stop, true);
    };
    const place = () => {
      const raw = document.getElementById(id);
      if (!raw) return;
      const projectEl = raw.matches('.project') ? raw : raw.closest<HTMLElement>('.project');
      if (projectEl && showProject(projectEl.id, 'instant')) return;
      const sectionEl = raw.matches('section') ? raw : raw.closest<HTMLElement>('section');
      const target = raw.classList.contains('anchor-alias') ? (sectionEl ?? raw) : raw;
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
      holdLight(target.querySelector<HTMLElement>('[data-entry]'), true, sectionEl?.id ?? target.id);
    };
    const nav = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
    const restored = nav?.type === 'reload' || nav?.type === 'back_forward';
    if (id) {
      frame = requestAnimationFrame(() => {
        if (!document.getElementById(id) || (restored && window.scrollY !== 0)) return;
        place();
        if (document.getElementById(id)?.matches('.project')) {
          history.replaceState({ ...(history.state ?? {}), project: id }, '');
        }
        const main = document.getElementById('main');
        if (main && 'ResizeObserver' in window) {
          ro = new ResizeObserver(place);
          ro.observe(main);
        }
        for (const type of TAKE_OVER) window.addEventListener(type, stop, { capture: true, passive: true });
        timer = window.setTimeout(stop, 2500);
      });
    }
    return () => {
      cancelAnimationFrame(frame);
      stop();
      window.removeEventListener('popstate', onPop);
    };
  }, []);
}

/** A copy button whose label changes in place: every label shares one grid cell. */
function CopyButton({
  label,
  text,
  message,
  onFailed,
}: {
  label: string;
  text: string;
  message: string;
  onFailed?: (text: string) => void;
}) {
  const { state, copy } = useCopy();
  return (
    <button
      type="button"
      className="cite-copy"
      data-state={state}
      onClick={async () => {
        const ok = await copy(text, message, undefined, onFailed ? '' : undefined);
        if (!ok) onFailed?.(text);
      }}
    >
      <span className="swap" aria-hidden="true">
        <Copy className="swap-a" size={16} weight="bold" />
        <Check className="swap-b" size={16} weight="bold" />
        <X className="swap-c" size={16} weight="bold" />
      </span>
      <span className="label-swap">
        <span className={state === 'idle' ? 'is-on' : undefined}>{label}</span>
        <span className={state === 'copied' ? 'is-on' : undefined}>Copied</span>
        <span className={state === 'failed' ? 'is-on' : undefined}>Copy failed</span>
      </span>
    </button>
  );
}

/**
 * Compact citation controls right below the entry metadata without echoing
 * the full author list. On clipboard failure, reveals selectable text.
 */
function Cite({
  item,
  group,
  id,
  onKeyDown,
}: {
  item: Publication;
  group: string;
  id: string;
  onKeyDown: (e: KeyboardEvent) => void;
}) {
  const [fallback, setFallback] = useState<{ text: string; seq: number } | null>(null);
  const fallbackRef = useRef<HTMLPreElement>(null);
  const text = plain(citation(item));
  const bib = bibtex(item, group);
  const showFallback = (failedText: string) =>
    setFallback((prev) => ({ text: failedText, seq: (prev?.seq ?? 0) + 1 }));

  useEffect(() => {
    if (fallback && fallbackRef.current) {
      window.getSelection()?.selectAllChildren(fallbackRef.current);
      announce('Copy did not work. The text is selected, ready to copy.');
    }
  }, [fallback]);

  return (
    <div className="cite" id={id} onKeyDown={onKeyDown}>
      <div className="cite-actions">
        <CopyButton label="Copy citation" text={text} message="Citation copied" onFailed={showFallback} />
        {bib && <CopyButton label="Copy BibTeX" text={bib} message="BibTeX copied" onFailed={showFallback} />}
      </div>
      {fallback && (
        <pre className="cite-fallback" ref={fallbackRef}>
          {fallback.text}
        </pre>
      )}
    </div>
  );
}

function PublicationEntry({ item, group, citable }: { item: Publication; group: string; citable: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const project = relatedProject(item);
  // Escape closes the citation and hands focus back to its button.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !open) return;
    e.preventDefault();
    setOpen(false);
    toggleRef.current?.focus();
  };
  return (
    <li className={citable ? 'entry pub has-cite' : 'entry pub'} data-entry>
      <span className="meta">{item.year}</span>
      <div className="body">
        <p className="title">{item.href ? <Dest href={item.href}>{tidy(item.title)}</Dest> : tidy(item.title)}</p>
        <Authors authors={item.authors} />
        <p className="sub venue">{tidy(item.venue)}</p>
        {project && (
          <p className="pub-project">
            <a
              className="cite-link"
              id={`${id}-related`}
              href={`#${projectId(project)}`}
              onClick={(e) => openProject(e, projectId(project))}
            >
              Project: {project.title}
            </a>
          </p>
        )}
      </div>
      {citable && (
        <>
          <button
            ref={toggleRef}
            type="button"
            className="cite-toggle"
            aria-label={`Cite: ${plain(tidy(item.title))}`}
            aria-expanded={open}
            aria-controls={id}
            onClick={(e) => {
              const next = !open;
              setOpen(next);
              if (next) holdLight(e.currentTarget.closest<HTMLElement>('[data-entry]'));
            }}
            onKeyDown={onKeyDown}
          >
            Cite
            <Plus className="more-icon" size={14} weight="bold" aria-hidden="true" />
          </button>
          {open ? <Cite item={item} group={group} id={id} onKeyDown={onKeyDown} /> : <div id={id} hidden />}
        </>
      )}
    </li>
  );
}

function isCitable(item: Publication, group: string) {
  if (!item.authors.trim()) return false;
  if (item.kind === 'talk' || item.kind === 'panel') return false;
  if (/manuscript|review|invited|panel/i.test(group)) return false;
  return true;
}

export function Research() {
  return (
    <section id="research" className="section" aria-labelledby="research-title">
      <div className="section-head">
        <h2 id="research-title">Research</h2>
      </div>
      {publications.map((group) => (
        <div className="group" key={group.group}>
          <h3 className="group-title">{group.group}</h3>
          <ol className="entries">
            {group.items.map((item) => (
              <PublicationEntry
                key={item.title}
                item={item}
                group={group.group}
                citable={isCitable(item, group.group)}
              />
            ))}
          </ol>
        </div>
      ))}
    </section>
  );
}

/** Legacy project fragment IDs whose content merged into a current project card. */
const PROJECT_ALIASES: Record<string, string[]> = {
  'project-medical-supply-inventory-automation': [
    'project-medical-supply-cataloging-from-photos',
    'project-automated-item-pricing',
  ],
};

function ProjectEntry({ project }: { project: Project }) {
  const links = project.detailLinks ?? [];
  const id = projectId(project);
  const aliases = PROJECT_ALIASES[id] ?? [];
  return (
    <li className="entry project" data-entry id={id} tabIndex={-1}>
      {aliases.map((alias) => (
        <span key={alias} id={alias} className="anchor-alias" aria-hidden="true" />
      ))}
      <p className="meta metric">
        <span className="metric-value">{project.metric}</span>
        <span className="metric-label">{project.metricLabel}</span>
      </p>
      <div className="body">
        <h3 className="title">{project.title}</h3>
        <p className="sub org">
          {links.length === 0 && project.link ? (
            <a className="org-link" href={project.link} {...out(project.link)}>
              {project.org}
            </a>
          ) : (
            project.org
          )}
        </p>
        <p className="desc">{tidy(project.description)}</p>
        {links.length > 0 && (
          <p className="project-links">
            {links.map((l) => (
              <Dest key={l.href + l.label} href={l.href}>
                {l.label}
              </Dest>
            ))}
          </p>
        )}
        {project.detailBullets?.length ? (
          <details className="more">
            <summary>
              Details
              <Plus className="more-icon" size={16} weight="bold" aria-hidden="true" />
            </summary>
            <div className="more-body">
              <ul>
                {project.detailBullets.map((b) => (
                  <li key={b}>{tidy(b)}</li>
                ))}
              </ul>
            </div>
          </details>
        ) : null}
      </div>
    </li>
  );
}

export function Work() {
  useHistoryAndHash();
  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <span id="work" className="anchor-alias" aria-hidden="true" />
      <div className="section-head">
        <h2 id="projects-title">Projects</h2>
      </div>
      <ol className="entries">
        {projects.map((p) => (
          <ProjectEntry key={p.title} project={p} />
        ))}
      </ol>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="section-head">
        <h2 id="experience-title">Experience</h2>
      </div>
      <ol className="entries">
        {siteConfig.experience.map((item) => (
          <li className="entry" data-entry key={`${item.org}-${item.role}`}>
            <span className="meta">{tidy(item.period)}</span>
            <div className="body">
              <p className="title">{tidy(item.org)}</p>
              <p className="sub role">{item.role}</p>
              <p className="desc">{tidy(item.description)}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="group">
        <h3 className="group-title">Leadership</h3>
        <ul className="plain leadership">
          {siteConfig.leadership.map((item) => (
            <li key={item.org}>
              <span className="meta">{tidy(item.period)}</span>
              <p>
                <strong>{item.org}</strong>
                <span className="sub">{item.role}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
      <div className="group" id="honours">
        <h3 className="group-title">Honors, University of Michigan</h3>
        <ul className="plain">
          {honours.map((item) => (
            <li key={item.title}>
              <span className="meta">{tidy(item.date)}</span>
              <p>
                <strong>{item.title}</strong>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="section-head">
        <h2 id="about-title">About</h2>
      </div>
      <ul className="plain education">
        {siteConfig.about.education.map((item) => (
          <li key={item.degree}>
            <span className="meta">{tidy(item.period)}</span>
            <p>
              <strong>{item.degree}</strong>
              <span className="sub">{item.school}</span>
            </p>
          </li>
        ))}
      </ul>
      <div className="prose">
        <p>
          Outside lab work, I like seeing what I can run on my own hardware. I’m building Tedi, a personal assistant
          for my schedule, email, and tasks.
        </p>
        <details className="aside">
          <summary>
            Tedi? Teddy?
            <Plus className="more-icon" size={16} weight="bold" aria-hidden="true" />
          </summary>
          <p>Teddy is my small, fluffy, very hyper dog. Ollie, my other dog, is much more composed.</p>
        </details>
        <p className="quiet">Away from the keyboard: probably working on a ramen broth.</p>
      </div>
    </section>
  );
}
