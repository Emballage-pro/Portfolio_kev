import { useEffect, useState } from 'react';
import { Header } from '../ui/Chrome';
import { SiteFooter } from '../ui/SiteFooter';
import { useT } from '../i18n';
import { ChessBoard } from '../components/ChessBoard';
import { ContainerScroll, Reveal, TextRotate } from '../components/motion';
import { CHESS_PROFILE, loadChess, savedChess } from '../data/games';

// Camp qui joue chaque ouverture, dans l'ordre de passion.openings.names.
const OPENING_SIDES = ['white', 'black', 'white', 'black', 'white', 'black'] as const;

export function PassionPage() {
  const t = useT().passion;
  const { mind, openings, quote } = t;
  const [chess, setChess] = useState(savedChess);
  useEffect(() => {
    const ctl = new AbortController();
    loadChess(ctl.signal).then((d) => { if (!ctl.signal.aborted) setChess(d); });
    return () => ctl.abort();
  }, []);
  const elo = chess.ratings.rapid ?? savedChess.ratings.rapid ?? '—';
  return (
    <div className="scroll-page passion">
      <Header route="passion" />
      <section className="passion-hero" aria-labelledby="passion-title">
        <div className="passion-copy">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 id="passion-title">{t.title[0]}<br /><em>{t.title[1]}</em>{t.title[2]}</h1>
          <p className="plays">{t.plays} <TextRotate words={t.words} className="rot" /></p>
          <p className="body">{t.body}</p>
          <dl className="chess-facts">
            <div><dt>{t.elo}</dt><dd className="mono elo">{elo}</dd></div>
            <div><dt>{t.practice}</dt><dd>{t.practiceValue}</dd></div>
            <div><dt>{t.profile}</dt><dd className="profile-links"><a href={CHESS_PROFILE} target="_blank" rel="noreferrer">Chess.com ↗</a></dd></div>
          </dl>
        </div>
        <ChessBoard games={chess.games} />
        <nav className="passion-bar" aria-label={t.onPage}>
          <span className="hide-sm">{t.onPage} —</span>
          <a href="#parties" onClick={(e) => { e.preventDefault(); document.getElementById('parties')?.scrollIntoView({ behavior: 'smooth' }); }}>01 {mind.nav} ↓</a>
          <a href="#ouvertures" onClick={(e) => { e.preventDefault(); document.getElementById('ouvertures')?.scrollIntoView({ behavior: 'smooth' }); }}>02 {openings.nav} ↓</a>
          <a href="#puzzles" onClick={(e) => { e.preventDefault(); document.getElementById('puzzles')?.scrollIntoView({ behavior: 'smooth' }); }}>03 {quote.nav} ↓</a>
        </nav>
      </section>

      <section id="parties" className="band" aria-labelledby="games-title">
        <ContainerScroll header={<><p className="eyebrow">01 — {mind.nav}</p><h2 id="games-title">{mind.title[0]}<em>{mind.title[1]}</em>{mind.title[2]}</h2></>}>
          <div className="game-card">
            <div className="game-card-text">
              {mind.paragraphs.map((p, i) => <p key={i}>{p.replace('{elo}', String(elo))}</p>)}
              <a href={CHESS_PROFILE} target="_blank" rel="noreferrer" className="underline">{mind.link} ↗</a>
            </div>
            <ul className="qualities">
              {mind.qualities.map((q) => <li key={q.title}><h3>{q.title}</h3><p>{q.text}</p></li>)}
            </ul>
          </div>
        </ContainerScroll>
      </section>

      <section id="ouvertures" className="band" aria-labelledby="open-title">
        <Reveal className="band-head"><p className="eyebrow">02 — {openings.nav}</p><h2 id="open-title">{openings.title[0]}<em>{openings.title[1]}</em>{openings.title[2]}</h2></Reveal>
        <ol className="opening-list">
          {openings.names.map((name, i) => (
            <Reveal as="li" key={i} delay={i * 0.05}><span className="mono">0{i + 1}</span><span className="name">{name}</span><span className="mono dim">{OPENING_SIDES[i] === 'white' ? t.white : t.black}</span></Reveal>
          ))}
        </ol>
      </section>

      <section id="puzzles" className="band quote-band" aria-labelledby="quote-title">
        <Reveal className="band-head"><p className="eyebrow">03 — {quote.nav}</p></Reveal>
        <Reveal>
          <figure className="quote">
            <blockquote id="quote-title">{quote.text}</blockquote>
            <figcaption className="mono">Blaise Pascal</figcaption>
          </figure>
        </Reveal>
        <Reveal delay={0.1}><p className="quote-note">{quote.note}</p></Reveal>
      </section>
      <SiteFooter />
    </div>
  );
}
