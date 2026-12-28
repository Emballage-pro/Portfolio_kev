import { useState } from 'react';
import { motion } from 'motion/react';
import { Header } from '../ui/Chrome';
import { HeroBlackHole } from '../components/HeroBlackHole';
import { Reveal } from '../components/motion';
import { href } from '../router';
import { SiteFooter } from '../ui/SiteFooter';
import { useT, type Dict } from '../i18n';
import portrait from '../assets/portrait.webp';

/**
 * Compétences : ce que je fais, avec quoi, et où on peut le vérifier.
 * Textes dans src/i18n (home.skills.missions) ; ici, ce qui ne se traduit pas.
 */
const MISSIONS: { id: keyof Dict['home']['skills']['missions']; command: string; tools: string[]; link: string }[] = [
  { id: 'osint', command: 'theHarvester -d example.com -b crtsh', link: 'https://github.com/Emballage-pro/Deducto/tree/main',
    tools: ['Shodan', 'Maltego', 'TheHarvester', 'Recon-ng', 'Google Dorking', 'DNS enumeration', 'Social Engineering'] },
  { id: 'network', command: 'nmap -sV -p- 192.168.56.10', link: href('projects', 'scanner'),
    tools: ['Nmap', 'Netcat', 'Wireshark', 'TCP/IP', 'Cisco Packet Tracer'] },
  { id: 'pentest', command: 'sqlmap -u "http://lab.local/item?id=1" --dbs', link: href('ctf'),
    tools: ['Burp Suite', 'Gobuster', 'SQLMap', 'Metasploit', 'John the Ripper', 'Hashcat'] },
  { id: 'forensic', command: 'steghide extract -sf image.jpg', link: href('projects', 'homelab'),
    tools: ['Exiftool', 'Steghide', 'Wireshark'] },
  { id: 'systems', command: 'docker compose up -d', link: href('projects', 'homelab'),
    tools: ['Windows Server', 'Active Directory', 'Docker', 'Proxmox', 'VPN'] },
  { id: 'dev', command: 'gcc -Wall scanner.c -o scanner', link: href('projects'),
    tools: ['Python', 'C', 'JavaScript', 'TypeScript', 'Bash/Shell', 'SQL', 'React', 'Next.js', 'Node.js', 'Express', 'Flask', 'FastAPI', 'Git', 'GitHub', 'VS Code'] },
];
/** CV au format PDF, à déposer dans public/ (ex. './cv-kevin-sabert.pdf'). null : le lien n'est pas affiché. */
const CV_FILE: string | null = null;
const EMAIL = 'sbtkevin2b@yahoo.com';
const LINKS = [
  { label: 'GitHub', handle: 'Emballage-pro', url: 'https://github.com/Emballage-pro' },
  { label: 'LinkedIn', handle: 'kevin-sabert', url: 'https://www.linkedin.com/in/kevin-sabert/' },
  { label: 'Root-Me', handle: 'KEV-858136', url: 'https://www.root-me.org/KEV-858136?inc=score&lang=fr' },
];

function CopyEmail() {
  const t = useT().home.contact;
  const [done, setDone] = useState(false);
  return (
    <div className="email-row">
      <a className="copy" href={`mailto:${EMAIL}`}>{EMAIL}</a>
      <button
        type="button"
        className="copy-state"
        onClick={async () => {
          try { await navigator.clipboard.writeText(EMAIL); setDone(true); window.setTimeout(() => setDone(false), 1800); } catch { /* presse-papiers indisponible */ }
        }}
      >
        <span aria-live="polite">{done ? t.copied : t.copy}</span>
      </button>
    </div>
  );
}

export function HomePage() {
  const t = useT().home;
  const { about, skills, contact } = t;
  return (
    <div className="scroll-page home">
      <Header route="home" />

      <section className="hero" aria-labelledby="hero-name">
        <HeroBlackHole><p className="hero-tag">{t.tag[0]}<br />{t.tag[1]}</p></HeroBlackHole>
        <div className="hero-intro">
          <p className="eyebrow">{t.role}</p>
          <p>{t.intro}</p>
        </div>
        <h1 id="hero-name" className="hero-name">
          <motion.span className="hero-line" initial={{ y: '40%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>Kevin</motion.span>
          <motion.span className="hero-line hero-line-2" initial={{ y: '40%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}><em>Sabert</em></motion.span>
        </h1>
        <nav className="hero-links" aria-label={t.quick}>
          <a href={href('projects')}><span>{t.seeProjects}</span><span className="mono">02 ↗</span></a>
          <a href={href('ctf')}><span>{t.enterCtf}</span><span className="mono">03 ↗</span></a>
          {CV_FILE && <a href={CV_FILE} target="_blank" rel="noreferrer"><span>{t.cv}</span><span className="mono">PDF ↓</span></a>}
        </nav>
      </section>

      <section id="a-propos" className="band about" aria-labelledby="about-title">
        <Reveal className="band-head">
          <p className="eyebrow">01 — {about.eyebrow}</p>
          <h2 id="about-title">{about.title[0]}<em>{about.title[1]}</em>{about.title[2]}</h2>
        </Reveal>
        <div className="about-grid">
          <Reveal className="about-id">
            <figure className="portrait">
              <img src={portrait} width="238" height="292" alt={about.photoAlt} decoding="async" />
              <span className="corner tl" /><span className="corner br" />
            </figure>
            <dl className="facts">
              {about.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
            </dl>
          </Reveal>
          <Reveal className="about-text" delay={0.05}>
            <p className="lead">{about.lead}</p>
            {about.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </Reveal>
          <Reveal className="about-side" delay={0.12}>
            <p className="eyebrow">{about.focusLabel}</p>
            <ul className="focus-list">
              {about.focus.map((f) => <li key={f.title}><strong>{f.title}</strong><span>{f.text}</span></li>)}
            </ul>
            <p className="eyebrow about-path">{about.pathLabel}</p>
            <ol className="timeline">
              {about.path.map((p, i) => (
                <li key={i}><span className="mono">{p.when}</span><strong>{p.what}</strong><span>{p.where}</span></li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section id="competences" className="band skills" aria-labelledby="skills-title">
        <Reveal className="band-head">
          <p className="eyebrow">02 — {skills.eyebrow}</p>
          <h2 id="skills-title">{skills.title[0]}<em>{skills.title[1]}</em>{skills.title[2]}</h2>
        </Reveal>
        <ol className="missions">
          {MISSIONS.map((m, i) => {
            const text = skills.missions[m.id];
            const external = m.link.startsWith('http');
            return (
              <Reveal as="li" key={m.id} className="mission">
                <div className="mission-head">
                  <p className="eyebrow">{`0${i + 1} · ${text.domain}`}</p>
                  <h3>{text.title}</h3>
                </div>
                <div className="mission-body">
                  <p>{text.text}</p>
                  <p className="command"><span className="sr-only">{skills.commandLabel} : </span><span className="prompt" aria-hidden="true">$</span><code>{m.command}</code></p>
                  <p className="mission-tools"><span className="sr-only">{skills.toolsLabel} : </span>{m.tools.join(' · ')}</p>
                </div>
                <a className="proof" href={m.link} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                  <span className="eyebrow">{skills.proofLabel}</span>
                  <strong>{text.proof} <span aria-hidden="true">{external ? '↗' : '→'}</span></strong>
                  <span>{text.proofText}</span>
                </a>
              </Reveal>
            );
          })}
        </ol>
      </section>

      <section id="contact" className="band contact" aria-labelledby="contact-title">
        <Reveal className="band-head">
          <p className="eyebrow">03 — {contact.eyebrow}</p>
          <h2 id="contact-title">{contact.title[0]}<em>{contact.title[1]}</em>{contact.title[2]}</h2>
        </Reveal>
        <div className="contact-grid">
          <Reveal delay={0.05}>
            <p className="lead">{contact.lead}</p>
            <CopyEmail />
          </Reveal>
          <Reveal delay={0.12}>
            <ul className="link-list">
              {LINKS.map((l) => (
                <li key={l.label}><a href={l.url} target="_blank" rel="noreferrer"><span>{l.label}</span><span className="mono">{l.handle} ↗</span></a></li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
