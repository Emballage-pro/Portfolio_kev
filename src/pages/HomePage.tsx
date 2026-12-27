import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Header } from '../ui/Chrome';
import { Reveal } from '../components/motion';
import { href } from '../router';
import { SiteFooter } from '../ui/SiteFooter';
import { useT, type Dict } from '../i18n';
import portrait from '../assets/portrait.webp';

function useNarrow() {
  const [n, setN] = useState(() => window.innerWidth < 760);
  useEffect(() => {
    const on = () => setN(window.innerWidth < 760);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return n;
}

function BlackHoleHero() {
  const reduce = useReducedMotion();
  // Sur mobile, le cadrage se recentre sur le trou noir (sinon il sort de l'écran).
  const narrow = useNarrow();
  const { scrollY } = useScroll();
  // En défilant, l'objet s'éloigne : il rapetisse et s'estompe.
  const scale = useTransform(scrollY, [0, 700], [1, 0.82]);
  const opacity = useTransform(scrollY, [0, 700], [1, 0.25]);
  return (
    <motion.svg className="bh" viewBox={narrow ? "560 -60 800 1000" : "0 0 1440 900"} preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={reduce ? undefined : { scale, opacity }}>
      <defs>
        <radialGradient id="h-neb" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#2A1D6B" stopOpacity="0.55" /><stop offset="0.6" stopColor="#16123A" stopOpacity="0.25" /><stop offset="1" stopColor="#05060A" stopOpacity="0" /></radialGradient>
        <linearGradient id="h-disk" x1="0" x2="1"><stop offset="0" stopColor="#FF7A45" stopOpacity="0" /><stop offset="0.3" stopColor="#FFB867" /><stop offset="0.55" stopColor="#FFE7C2" /><stop offset="0.8" stopColor="#FFB867" /><stop offset="1" stopColor="#FF7A45" stopOpacity="0" /></linearGradient>
        <filter id="h-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
        <filter id="h-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" /></filter>
      </defs>
      <circle cx="960" cy="400" r="520" fill="url(#h-neb)" className="bh-neb" />
      <g fill="none" stroke="#1C2230">
        <ellipse cx="960" cy="400" rx="560" ry="150" />
        <ellipse cx="960" cy="400" rx="440" ry="118" strokeDasharray="2 6" />
        <line x1="960" y1="40" x2="960" y2="860" strokeDasharray="1 7" />
        <line x1="300" y1="400" x2="1440" y2="400" strokeDasharray="1 7" />
      </g>
      <g className="bh-orbiter"><circle cx="1520" cy="400" r="3" fill="#4C7DFF" /></g>
      <circle cx="960" cy="400" r="138" fill="none" stroke="#FFB867" strokeWidth="16" opacity="0.35" filter="url(#h-glow)" className="bh-ring" />
      <circle cx="960" cy="400" r="128" fill="none" stroke="#FFD9A3" strokeWidth="3" opacity="0.9" filter="url(#h-soft)" />
      <ellipse cx="960" cy="400" rx="330" ry="46" fill="none" stroke="url(#h-disk)" strokeWidth="22" opacity="0.5" filter="url(#h-glow)" className="bh-disk" />
      <ellipse cx="960" cy="400" rx="300" ry="40" fill="none" stroke="url(#h-disk)" strokeWidth="6" />
      <circle cx="960" cy="400" r="118" fill="#000" />
      <path d="M 660 400 A 300 40 0 0 0 1260 400" fill="none" stroke="url(#h-disk)" strokeWidth="7" />
      <path d="M 630 400 A 330 46 0 0 0 1290 400" fill="none" stroke="url(#h-disk)" strokeWidth="20" opacity="0.45" filter="url(#h-glow)" className="bh-disk" />
      <g fill="#E9E6DF" className="bh-stars">
        <circle cx="212" cy="164" r="1" /><circle cx="388" cy="96" r="0.8" /><circle cx="1312" cy="148" r="1.2" /><circle cx="1188" cy="702" r="0.9" />
        <circle cx="702" cy="122" r="0.7" /><circle cx="1366" cy="560" r="1" /><circle cx="548" cy="640" r="0.8" /><circle cx="1040" cy="806" r="0.7" />
      </g>
      <g stroke="#8A93A6"><line x1="1104" y1="268" x2="1168" y2="204" /><line x1="1168" y1="204" x2="1252" y2="204" /></g>
    </motion.svg>
  );
}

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
  { id: 'dev', command: 'npm run build && git push', link: href('projects'),
    tools: ['Python', 'C', 'JavaScript', 'TypeScript', 'Bash/Shell', 'SQL', 'React', 'Next.js', 'Node.js', 'Express', 'Flask', 'FastAPI', 'Git', 'GitHub', 'VS Code'] },
];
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
        <BlackHoleHero />
        <p className="hero-tag">{t.tag[0]}<br />{t.tag[1]}</p>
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
        </nav>
        <div className="hero-bar">
          <span className="hide-sm">{t.barLabel}</span>
          <a href={href('passion')} className="hero-passion"><em>{t.barChess}</em><span className="rule" /><span className="hide-sm">{t.barBoard} </span><span>↗</span></a>
          <span className="hide-sm">{t.barElo}</span>
          <a href="#a-propos" className="hero-scroll hide-sm" onClick={(e) => { e.preventDefault(); document.getElementById('a-propos')?.scrollIntoView({ behavior: 'smooth' }); }}>{t.scroll} ↓</a>
        </div>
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
