import { siteConfig, profileImage } from './config';
import { Roles, Publications, ProjectLink, RelatedTalks } from './Sections';

export default function Site() {
  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <symbol id="arrow" viewBox="0 0 16 16">
          <path d="M2 14 14 2M3 2h11v11" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </symbol>
      </svg>
      <header id="top">
        <a className="mark" href="#top" aria-label="Russell G. Day home">
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <path id="ray" d="M16 0h4v36h-4z" />
            <use href="#ray" transform="rotate(30 18 18)" />
            <use href="#ray" transform="rotate(60 18 18)" />
            <use href="#ray" transform="rotate(90 18 18)" />
            <use href="#ray" transform="rotate(120 18 18)" />
            <use href="#ray" transform="rotate(150 18 18)" />
          </svg>
          RGD
        </a>
        <nav>
          <a href="#research">Research</a>
          <a href="#experience">Experience</a>
          <a href="#publications">Publications</a>
          <a href={siteConfig.cv.href} className="cv">
            CV{' '}
            <svg className="arrow">
              <use href="#arrow" />
            </svg>
          </a>
          <button type="button" id="appearance" aria-label="Dark mode" aria-pressed="false">
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.7"
            >
              <path className="luna" d="M20.8 14a9 9 0 0 1-10.7-10.7A9.13 9.13 0 1 0 20.8 14Z" />
              <g className="sol">
                <circle cx="12" cy="12" r="4.25" />
                <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.95 4.95l1.41 1.41m11.28 11.28 1.41 1.41M4.95 19.05l1.41-1.41M17.64 6.36l1.41-1.41" />
              </g>
            </svg>
          </button>
        </nav>
      </header>
      <main id="main">
        <div className="hero">
          <div>
            <div className="mono">University of Michigan &nbsp;/&nbsp; Ann Arbor, MI</div>
            <h1 id="name">{siteConfig.name}</h1>
            <p className="intro">
              I study how AI can help radiologists interpret medical images and clinical records. At
              Michigan Medicine’s <a href="https://cad-ai.med.umich.edu/">CAD-AI Lab</a>, I’m comparing how
              different AI models write chest X-ray reports.
            </p>
            <div className="links">
              <a href="mailto:russday@umich.edu" className="email">
                Email me{' '}
                <svg className="arrow">
                  <use href="#arrow" />
                </svg>
              </a>
              <a href="https://linkedin.com/in/russell-day">
                LinkedIn{' '}
                <svg className="arrow">
                  <use href="#arrow" />
                </svg>
              </a>
              <a className="usage-card" href="/usage/">
                AI plan usage{' '}
                <svg className="arrow" aria-hidden="true">
                  <use href="#arrow" />
                </svg>
              </a>
            </div>
          </div>
          <figure className="lead">
            <a href="#radiology" data-go="radiology" aria-label="Open the chest X-ray project">
              <canvas
                width="1500"
                height="1260"
                aria-label="Stippled illustration of lungs with branching airways"
              ></canvas>
              <noscript>
                <img src={profileImage} alt={siteConfig.name} />
              </noscript>
              <figcaption>
                <b>Fig. 01</b> / Pulmonary anatomy
              </figcaption>
            </a>
          </figure>
        </div>
        <section id="research">
          <div className="sectionhead">
            <h2>Research</h2>
            <small>Selected projects</small>
          </div>
          <details data-cv="" id="radiology">
            <summary>
              <span>01 / Radiology</span>
              <div>
                <h3>Generating chest X-ray reports</h3>
                <p>CAD-AI Lab · Michigan Medicine</p>
              </div>
            </summary>
            <div>
              I evaluate UniRG-CXR and MedGemma and design reinforcement learning rewards for chest X-ray
              reports.
            </div>
          </details>
          <details data-cv="" id="onco">
            <summary>
              <span>02 / Oncology</span>
              <div>
                <h3>Predicting five-year survival in bladder cancer</h3>
                <p>CAD-AI Lab · Michigan Medicine</p>
              </div>
            </summary>
            <div>
              I compared LoRA with full fine-tuning to extract clinical information from patient records.
              The 3B language model reached 96% accuracy. When we combined its extractions with imaging, the
              survival model achieved the same AUC as it did with manually extracted data (0.89).{' '}
              <ProjectLink index={0} />.
            </div>
          </details>
          <details data-cv="" id="reviews">
            <summary>
              <span>03 / Orthopedics</span>
              <div>
                <h3>Screening articles for systematic reviews</h3>
                <p>Henry Ford Health</p>
              </div>
            </summary>
            <div>
              We compared 10 language models with human reviewers on 3,293 articles for a systematic review
              in hand surgery. <ProjectLink index={1} /> <RelatedTalks />
            </div>
          </details>
          <details data-cv="" id="sleep">
            <summary>
              <span>04 / Neuroscience</span>
              <div>
                <h3>Sleep and memory consolidation</h3>
                <p>Aton Lab · University of Michigan</p>
              </div>
            </summary>
            <div>
              From 2023 to 2024, I collected and analyzed data from mice to study the effect of sleep on
              memory consolidation.
            </div>
          </details>
        </section>
        <section id="experience">
          <div className="sectionhead">
            <h2>Experience</h2>
            <div className="filters jobs" role="group" aria-label="Filter experience">
              <button type="button" aria-pressed="true">
                All
              </button>
              <button type="button" aria-pressed="false">
                Engineering
              </button>
              <button type="button" aria-pressed="false">
                Leadership
              </button>
            </div>
          </div>
          <Roles />
        </section>
        <section id="publications">
          <div className="sectionhead">
            <h2>Publications &amp; talks</h2>
            <div className="filters" role="group" aria-label="Filter publications">
              <button type="button" aria-pressed="true">
                All
              </button>
              <button type="button" aria-pressed="false">
                Papers
              </button>
              <button type="button" aria-pressed="false">
                Under review
              </button>
              <button type="button" aria-pressed="false">
                Talks
              </button>
            </div>
          </div>
          <Publications />
        </section>
        <section id="about">
          <div className="sectionhead">
            <h2>Education</h2>
            <small>University of Michigan</small>
          </div>
          <article>
            <div className="year">2026 – 2028</div>
            <div>
              <h3>M.S. Computational Medicine and Bioinformatics</h3>
              <p>Michigan Medicine · Accelerated Master’s Program</p>
            </div>
          </article>
          <article>
            <div className="year">2023 – 2027</div>
            <div>
              <h3>B.S. Data Science · Minor in Business</h3>
              <p>College of LSA &amp; Ross School of Business · James B. Angell Scholar</p>
            </div>
          </article>
        </section>
        <section id="community">
          <div className="sectionhead">
            <h2>Around Ann Arbor</h2>
            <small>Community</small>
          </div>
          <details data-cv="" id="kitchen">
            <summary>
              <span>Jun 2025 – Present</span>
              <div>
                <h3>Food Gatherers Community Kitchen</h3>
                <p>Volunteer · Robert J. Delonis Center</p>
              </div>
            </summary>
            <div>
              I cook, serve hot meals and help clean up after service at the Robert J. Delonis Center in Ann
              Arbor.
            </div>
          </details>
        </section>
      </main>

      <footer id="contact">
        <a href="mailto:russday@umich.edu">russday@umich.edu ↗</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </>
  );
}
