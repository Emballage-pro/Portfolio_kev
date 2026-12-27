import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { routeDetail } from '../router';
import { Header } from '../ui/Chrome';
import { SiteFooter } from '../ui/SiteFooter';
import { Reveal } from '../components/motion';
import { useT, type Dict } from '../i18n';
import deducto from '../assets/projects/deducto.webp';
import scanner from '../assets/projects/scanner.webp';
import homelab from '../assets/projects/homelab.webp';
import websites from '../assets/projects/websites.webp';

type Cat = keyof Dict['projects']['cats'];
type Project = {
  /** Titre, description et texte de l'image : src/i18n, projects.items[id]. */
  id: keyof Dict['projects']['items'];
  code: string;
  cat: Cat;
  lang: string;
  stack: (t: Dict['projects']) => string[];
  image: string;
  /** Dépôt du projet ; sans lien, la fiche renvoie au profil GitHub. */
  repo?: string;
};

// Projets et images repris de l'ancien portfolio (sbt-kevin.dev).
const PROJECTS: Project[] = [
  { id: 'deducto', code: 'P-01', cat: 'security', lang: 'Python', image: deducto, stack: () => ['Python', 'OSINT', 'API', 'Data Analysis'], repo: 'https://github.com/Emballage-pro/Deducto/tree/main' },
  { id: 'scanner', code: 'P-02', cat: 'network', lang: 'C', image: scanner, stack: (t) => ['C', t.networkTag, 'TCP/IP', 'Sockets'] },
  { id: 'homelab', code: 'P-03', cat: 'network', lang: 'Proxmox', image: homelab, stack: (t) => ['Proxmox', 'Docker', t.virtualizationTag, t.networkTag] },
  { id: 'websites', code: 'P-04', cat: 'web', lang: 'React', image: websites, stack: () => ['React', 'Node.js', 'MySQL'] },
];
const GITHUB = 'https://github.com/Emballage-pro';
const FILTERS: ('all' | Cat)[] = ['all', 'security', 'network', 'web'];
const EASE = [0.22, 1, 0.36, 1] as const;

export function ProjectsPage() {
  const t = useT().projects;
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const list = useMemo(() => PROJECTS.filter((p) => filter === 'all' || p.cat === filter), [filter]);
  const [activeCode, setActive] = useState(() => (PROJECTS.find((p) => p.id === routeDetail()) ?? PROJECTS[0]).code);
  const active = list.find((p) => p.code === activeCode) ?? list[0];
  const count = (f: (typeof FILTERS)[number]) => String(f === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.cat === f).length).padStart(2, '0');

  return (
    <div className="scroll-page projects">
      <Header route="projects" />
      <main className="projects-main">
        <div className="projects-head">
          <h1><motion.span initial={{ y: '30%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease: EASE }} style={{ display: 'inline-block' }}>{t.title[0]}<em>{t.title[1]}</em>{t.title[2]}</motion.span></h1>
          <div className="filters" role="group" aria-label={t.filterLabel}>
            {FILTERS.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === 'all' ? t.all : t.cats[f]} <sup>{count(f)}</sup>
                {filter === f && <motion.span layoutId="filter-line" className="filter-line" transition={{ duration: reduce ? 0 : 0.4, ease: EASE }} />}
              </button>
            ))}
          </div>
        </div>

        <div className="projects-grid">
          <ul className="project-list" aria-label={t.listLabel}>
            <AnimatePresence initial={false} mode="popLayout">
              {list.map((p, i) => {
                const on = p.code === active.code;
                return (
                  <motion.li
                    key={p.code}
                    layout={!reduce}
                    initial={{ opacity: 0, x: reduce ? 0 : -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: reduce ? 0 : 16 }}
                    transition={{ duration: 0.45, delay: reduce ? 0 : i * 0.04, ease: EASE }}
                  >
                    <button
                      type="button"
                      className={`project-row${on ? ' is-active' : ''}`}
                      aria-pressed={on}
                      onMouseEnter={() => setActive(p.code)}
                      onFocus={() => setActive(p.code)}
                      onClick={() => setActive(p.code)}
                    >
                      <span className="mono code">{p.code}</span>
                      <span className="title">{t.items[p.id].title}{on && <span className="arrow" aria-hidden="true"> →</span>}</span>
                      <span className="mono cat">{t.cats[p.cat]}</span>
                      <span className="mono year">{p.lang}</span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          <aside className="project-aside" aria-live="polite">
            <div className="preview">
              <div className="preview-grid" />
              <AnimatePresence initial={false}>
                <motion.img
                  key={active.code}
                  className="preview-img"
                  src={active.image}
                  alt={t.items[active.id].alt}
                  initial={{ opacity: 0, scale: reduce ? 1 : 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0.15 : 0.7, ease: EASE }}
                />
              </AnimatePresence>
              <span className="corner tl" /><span className="corner br" />
            </div>
            <dl className="project-meta">
              <dt>{t.description}</dt><dd>{t.items[active.id].text}</dd>
              <dt>{t.stack}</dt><dd className="mono">{active.stack(t).join(' / ')}</dd>
              <dt>{t.category}</dt><dd className="mono">{t.cats[active.cat]}</dd>
            </dl>
            <div className="project-links">
              <a href={active.repo ?? GITHUB} target="_blank" rel="noreferrer" className="primary">{active.repo ? t.code : t.github} ↗</a>
            </div>
            <svg className="aside-orbit" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="140" fill="none" stroke="#1C2230" strokeDasharray="2 6" /><g className="aside-orbit-dot"><circle cx="150" cy="10" r="3" fill="#4C7DFF" /></g></svg>
          </aside>
        </div>

        <Reveal>
          <p className="projects-hint">{t.subtitle}</p>
        </Reveal>
      </main>
      <SiteFooter />
    </div>
  );
}
