/*
 * Compétences : une constellation où chaque savoir-faire est relié au projet qui le prouve,
 * et l'étude de cas du projet choisi. Textes dans src/i18n (home.skills).
 * Carte dessinée dans un repère de 900 × 580 ; sur mobile, elle devient une liste reliée par un trait.
 */
import { useState } from 'react';
import { href } from '../router';
import { useT, type Dict } from '../i18n';

type Skills = Dict['home']['skills'];
type CaseId = keyof Skills['cases'];
type SkillId = keyof Skills['nodes'];

const CASES: { id: CaseId; x: number; y: number; link: string }[] = [
  { id: 'deducto', x: 190, y: 150, link: 'https://github.com/Emballage-pro/Deducto/tree/main' },
  { id: 'scanner', x: 250, y: 440, link: href('projects', 'scanner') },
  { id: 'homelab', x: 560, y: 455, link: href('projects', 'homelab') },
  { id: 'ctf', x: 640, y: 165, link: href('ctf') },
];
/** `label` : où écrire le nom pour qu'aucun trait ne le traverse. */
const SKILLS: { id: SkillId; x: number; y: number; from: CaseId[]; label?: 'above' | 'left' }[] = [
  { id: 'osint', x: 80, y: 55, from: ['deducto'] },
  { id: 'automation', x: 325, y: 58, from: ['deducto'] },
  { id: 'dns', x: 60, y: 245, from: ['deducto'] },
  { id: 'coding', x: 345, y: 285, from: ['deducto', 'scanner', 'ctf'] },
  { id: 'sockets', x: 70, y: 375, from: ['scanner'], label: 'above' },
  { id: 'tcpip', x: 400, y: 400, from: ['scanner', 'homelab', 'ctf'], label: 'left' },
  { id: 'virtualization', x: 470, y: 545, from: ['homelab'] },
  { id: 'monitoring', x: 715, y: 525, from: ['homelab'] },
  { id: 'forensics', x: 650, y: 330, from: ['homelab', 'ctf'] },
  { id: 'web', x: 490, y: 58, from: ['ctf'] },
  { id: 'crypto', x: 740, y: 50, from: ['ctf'] },
  { id: 'ad', x: 755, y: 250, from: ['ctf'] },
];
const spot = (id: CaseId) => CASES.find((c) => c.id === id)!;

export function SkillSky() {
  const t = useT().home.skills;
  const [active, setActive] = useState<CaseId>('deducto');
  const { link } = spot(active);
  const study = t.cases[active];
  const external = link.startsWith('http');
  const lit = SKILLS.filter((s) => s.from.includes(active));
  const rows = [[t.goalLabel, study.goal], [t.builtLabel, study.built], [t.learnedLabel, study.learned]].filter(([, text]) => text);

  return (
    <div className="sky">
      <div className="sky-map">
        <svg viewBox="0 0 900 580" aria-hidden="true">
          {SKILLS.flatMap((s) => s.from.map((c) => (
            <line key={s.id + c} className={c === active ? 'on' : undefined} x1={s.x} y1={s.y} x2={spot(c).x} y2={spot(c).y} />
          )))}
          {SKILLS.map((s) => (
            <g key={s.id} className={s.from.includes(active) ? 'on' : undefined}>
              <circle cx={s.x} cy={s.y} r="4.5" />
              <text x={s.x + (s.label === 'left' ? -10 : s.label === 'above' ? 0 : 12)} y={s.y + (s.label === 'above' ? -14 : s.label === 'left' ? -8 : 5)} textAnchor={s.label === 'left' ? 'end' : 'start'}>{t.nodes[s.id]}</text>
            </g>
          ))}
        </svg>
        <div className="sky-projects" role="group" aria-label={t.pickLabel}>
          {CASES.map((c) => (
            <button key={c.id} type="button" className={`at-${c.id}`} aria-pressed={c.id === active} onClick={() => setActive(c.id)}
              style={{ left: `${(c.x / 900) * 100}%`, top: `${(c.y / 580) * 100}%` }}>
              <span className="star" aria-hidden="true" /><span className="name">{t.cases[c.id].name}</span>
            </button>
          ))}
        </div>
      </div>

      <article className="study" key={active} aria-live="polite">
        <h3>{study.name}</h3>
        <ul className="study-skills" aria-label={t.skillsLabel}>{lit.map((s) => <li key={s.id}>{t.nodes[s.id]}</li>)}</ul>
        <dl>{rows.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
        <a className="underline" href={link} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>{study.link} {external ? '↗' : '→'}</a>
      </article>
    </div>
  );
}
