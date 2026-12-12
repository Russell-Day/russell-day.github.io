import { useEffect, useLayoutEffect, useRef } from 'react';
import { Check, Copy, Moon, Sun, X } from '@phosphor-icons/react';
import { profileImage } from './config';
import { EMAIL, NAME, NAME_ZH, cv, github, linkedin, tidy } from './content';
import { holdLight, useCopy, useMedia, usePassed, useReading, useTheme } from './hooks';
import { pulseLamp } from './lamp';
import { About, Experience, Research, Work } from './Sections';

// Bearing light. 戴光 means "bearing light": the motif is used twice and no
// more. 光 is amber in the name, and one thing is lit: the current-work block
// at rest, then the entry being read (the one at the middle of the screen, or
// the one you hover, focus or tap). Everything that moves is that light: the
// lamp travelling between entries, the glow under the pointer, the evening
// switch, and 光 itself when you touch the name.

/** The Chinese name (戴光佑) with 光 ("light") picked out. */
function ZhName({ className, lit = true }: { className?: string; lit?: boolean }) {
  const [before, ...rest] = NAME_ZH.split('光');
  return (
    <span className={className} lang="zh-Hans">
      {before}
      {rest.length > 0 && (lit ? <span className="guang">光</span> : '光')}
      {rest.join('光')}
    </span>
  );
}

/**
 * The upright 戴光佑 beside the portrait. Touching it (click, tap, Enter or
 * Space) kindles 光 and brightens the lamp once. Holding it down warms 光
 * first, and the longer the hold, the brighter it kindles. It adds no visible
 * text, so the heading still reads "Russell G. Day 戴光佑".
 */
function Kindle() {
  const ref = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const since = useRef(0); // when the current press began
  const heat = useRef({ value: 0, at: 0 }); // how long the last press was held
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const press = () => {
    since.current = performance.now();
    ref.current?.classList.add('is-pressing');
  };
  const cancel = () => {
    since.current = 0;
    ref.current?.classList.remove('is-pressing');
  };
  const release = () => {
    if (since.current) {
      const now = performance.now();
      heat.current = { value: Math.min(1, (now - since.current) / 1200), at: now };
    }
    cancel();
  };
  const kindle = () => {
    const b = ref.current;
    if (!b) return;
    release();
    const { value, at } = heat.current;
    heat.current = { value: 0, at: 0 };
    b.style.setProperty('--heat', performance.now() - at < 600 ? value.toFixed(2) : '0');
    b.classList.remove('is-kindled');
    void b.offsetWidth;
    b.classList.add('is-kindled');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => b.classList.remove('is-kindled'), 1400);
    pulseLamp();
  };
  return (
    <button
      ref={ref}
      type="button"
      className="name-zh kindle"
      aria-describedby="kindle-hint"
      onPointerDown={(e) => e.isPrimary && e.button === 0 && press()}
      onPointerUp={release}
      // Dragged off while held (a touch that turns into a scroll cancels).
      onPointerLeave={(e) => e.buttons !== 0 && cancel()}
      onPointerCancel={cancel}
      onKeyDown={(e) => e.key === ' ' && !e.repeat && press()}
      onBlur={cancel}
      onClick={kindle}
    >
      <ZhName className="kindle-text" />
    </button>
  );
}

function CopyEmail() {
  const { state, copy } = useCopy();
  return (
    <button
      type="button"
      className="cite-copy email-copy"
      aria-label={state === 'failed' ? 'Copy failed. Copy email address' : 'Copy email address'}
      data-state={state}
      onClick={(e) => {
        // The address takes the light, so the copy's pulse lands on it.
        const row = e.currentTarget.closest<HTMLElement>('.email-row');
        holdLight(row);
        void copy(EMAIL, 'Email address copied', row?.querySelector('.email'));
      }}
    >
      <span className="swap" aria-hidden="true">
        <Copy className="swap-a" size={16} weight="bold" />
        <Check className="swap-b" size={16} weight="bold" />
        <X className="swap-c" size={16} weight="bold" />
      </span>
      <span className="label-swap">
        <span className={state === 'idle' ? 'is-on' : undefined}>Copy</span>
        <span className={state === 'copied' ? 'is-on' : undefined}>Copied</span>
        <span className={state === 'failed' ? 'is-on' : undefined}>Copy failed</span>
      </span>
    </button>
  );
}

// The build prerenders this page on the server, where layout effects can't run.
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const SECTIONS = ['research', 'projects', 'experience', 'about', 'contact'];

// Nav items match the section headings 1-to-1.
const NAV: { id: string; label: string }[] = [
  { id: 'research', label: 'Research' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default function Site() {
  const { evening, toggle } = useTheme();
  const nameRef = useRef<HTMLHeadingElement>(null);
  const pastName = usePassed(nameRef);
  const current = useReading(SECTIONS);
  // Desktop header shows the scrolled brand + CV from 1024px.
  const wide = useMedia('(min-width: 1024px)');
  const navRef = useRef<HTMLElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);

  // One marker under the current nav item that slides from item to item.
  useClientLayoutEffect(() => {
    const nav = navRef.current;
    const mark = markRef.current;
    if (!nav || !mark) return;
    let live = true;
    const place = () => {
      if (!live) return;
      const label = nav.querySelector<HTMLElement>('a[aria-current] .nav-label');
      if (!label || !label.offsetWidth) {
        mark.classList.remove('is-on');
        mark.style.transform = '';
        return;
      }
      const fresh = !mark.classList.contains('is-on');
      if (fresh) mark.classList.add('is-placing');
      mark.style.transform = `translate3d(${label.offsetLeft}px, ${label.offsetTop + label.offsetHeight + 6}px, 0) scaleX(${label.offsetWidth})`;
      if (fresh) {
        void mark.offsetWidth;
        mark.classList.remove('is-placing');
      }
      mark.classList.add('is-on');
    };
    place();
    void document.fonts?.ready.then(place);
    window.addEventListener('resize', place, { passive: true });
    return () => {
      live = false;
      window.removeEventListener('resize', place);
    };
  }, [current, wide]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="bar">
        <div className="bar-in">
          <a
            className={`brand${pastName ? ' is-shown' : ''}`}
            href="#top"
            aria-label={`${NAME}, back to top`}
            aria-hidden={!pastName || undefined}
            tabIndex={pastName ? 0 : -1}
          >
            <span className="brand-en">{NAME}</span>
            {wide && <ZhName className="brand-zh" />}
          </a>
          <nav className="nav" aria-label="Sections" ref={navRef}>
            {NAV.map((item) => {
              const here = current === item.id;
              return (
                <a
                  key={item.id}
                  className={item.id === 'contact' ? 'nav-contact' : undefined}
                  href={`#${item.id}`}
                  aria-current={here ? 'location' : undefined}
                >
                  <span className="nav-label">{item.label}</span>
                </a>
              );
            })}
            <span className="nav-mark" ref={markRef} aria-hidden="true" />
          </nav>
          <div className="tools">
            <a className="tool-cv" href={cv.href} target="_blank" rel="noreferrer">
              {cv.label}
            </a>
            <button
              type="button"
              className="theme"
              onClick={toggle}
              aria-pressed={evening}
              aria-label={evening ? 'Switch to daylight mode' : 'Switch to evening mode'}
              title={evening ? 'Daylight mode' : 'Evening mode'}
            >
              {evening ? (
                <Sun size={16} weight="bold" aria-hidden="true" />
              ) : (
                <Moon size={16} weight="bold" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <div className="lamp" aria-hidden="true">
          <div className="lamp-glow" />
        </div>
        <section id="top" className="hero" aria-labelledby="name">
          <h1 id="name" className="name" ref={nameRef}>
            <span className="name-en">{NAME.replace(/ (?=\S+$)/, '\u00a0')}</span> <Kindle />
          </h1>
          <span id="kindle-hint" hidden>
            Lights 光, the character for light
          </span>
          <img
            className="photo"
            src={profileImage}
            alt="Portrait of Russell G. Day"
            width={1200}
            height={1500}
            decoding="async"
            fetchPriority="high"
          />
          <p className="intro">
            Premed data science student at the University of Michigan, pursuing an accelerated M.S. in Computational
            Medicine and Bioinformatics. I work on clinical language models and medical imaging.
          </p>
          <div className="now" data-rest-light>
            <p className="now-line">
              {tidy('At Michigan Medicine’s CAD-AI Lab, I train a vision-language model to write chest X-ray reports.')}
            </p>
          </div>
          <div className="actions">
            <a className="btn" href={`mailto:${EMAIL}`}>
              Email me
            </a>
            <span className="action-links">
              <a className="hero-cv" href={cv.href} target="_blank" rel="noreferrer">
                {cv.label}
              </a>
              <a href={github.href} target="_blank" rel="noreferrer">
                GitHub
              </a>
              <a href={linkedin.href} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </span>
          </div>
        </section>

        <Research />
        <Work />
        <Experience />
        <About />

        <section id="contact" className="section contact" aria-labelledby="contact-title">
          <div className="contact-row">
            <h2 id="contact-title">Contact</h2>
            <p className="email-row">
              <a className="email" href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
              <CopyEmail />
            </p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a href="#top">Back to top</a>
      </footer>
      <p id="announce" className="sr-only" aria-live="polite" />
    </>
  );
}
