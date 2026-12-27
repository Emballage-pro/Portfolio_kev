import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Header } from '../ui/Chrome';
import { SiteFooter } from '../ui/SiteFooter';
import { useT } from '../i18n';
import { ChessGrid, ContainerScroll, Reveal, TextRotate } from '../components/motion';

const GLYPH: Record<string, string> = { K: '\u265A', Q: '\u265B', R: '\u265C', B: '\u265D', N: '\u265E', P: '\u265F' };
type Piece = { id: string; type: string; white: boolean; sq: string };

function startPosition(): Piece[] {
  const back = 'RNBQKBNR';
  const out: Piece[] = [];
  'abcdefgh'.split('').forEach((f, i) => {
    out.push({ id: `w${back[i]}${f}`, type: back[i], white: true, sq: `${f}1` });
    out.push({ id: `wP${f}`, type: 'P', white: true, sq: `${f}2` });
    out.push({ id: `b${back[i]}${f}`, type: back[i], white: false, sq: `${f}8` });
    out.push({ id: `bP${f}`, type: 'P', white: false, sq: `${f}7` });
  });
  return out;
}

// Partie espagnole, à titre d'exemple : évaluation indicative ; la notation des coups suit la langue (passion.san).
const MOVES = [
  { from: 'e2', to: 'e4', eval: 0.3 },
  { from: 'e7', to: 'e5', eval: 0.3 },
  { from: 'g1', to: 'f3', eval: 0.2 },
  { from: 'b8', to: 'c6', eval: 0.3 },
  { from: 'f1', to: 'b5', eval: 0.3 },
];

const xy = (sq: string) => ({ x: sq.charCodeAt(0) - 97, y: 8 - Number(sq[1]) });

function Board() {
  const t = useT().passion;
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [ply, setPly] = useState(reduce ? MOVES.length : 0);

  useEffect(() => {
    if (!ready || reduce) return;
    const t = window.setTimeout(() => setPly((p) => (p >= MOVES.length ? 0 : p + 1)), ply >= MOVES.length ? 5200 : ply === 0 ? 1400 : 1600);
    return () => window.clearTimeout(t);
  }, [ready, ply, reduce]);

  const pieces = useMemo(() => {
    const ps = startPosition();
    for (const m of MOVES.slice(0, ply)) {
      const p = ps.find((q) => q.sq === m.from);
      if (p) p.sq = m.to;
    }
    return ps;
  }, [ply]);

  const last = ply > 0 ? MOVES[ply - 1] : null;
  const evalv = last ? last.eval : 0;
  const whiteShare = 50 + Math.max(-45, Math.min(45, evalv * 10));

  return (
    <div className="board-wrap">
      <div className="board">
        <ChessGrid onDone={() => setReady(true)} />
        {last && (
          <svg className="board-trail" viewBox="0 0 8 8" aria-hidden="true">
            {(() => { const a = xy(last.from), b = xy(last.to); return <motion.path key={ply} d={`M ${a.x + 0.5} ${a.y + 0.5} Q ${(a.x + b.x) / 2 + 0.8} ${(a.y + b.y) / 2} ${b.x + 0.5} ${b.y + 0.5}`} fill="none" stroke="#4C7DFF" strokeWidth="0.03" strokeDasharray="0.08 0.12" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />; })()}
          </svg>
        )}
        {pieces.map((p, i) => {
          const { x, y } = xy(p.sq);
          const moved = last && p.sq === last.to;
          return (
            <motion.span
              key={p.id}
              className={`piece ${p.white ? 'white' : 'black'}${moved ? ' moved' : ''}${p.type === 'P' ? ' pawn' : ''}`}
              aria-hidden="true"
              initial={reduce ? false : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: ready || reduce ? 1 : 0, scale: ready || reduce ? 1 : 0.6, left: `${x * 12.5}%`, top: `${y * 12.5}%` }}
              transition={{ opacity: { delay: reduce ? 0 : (i % 16) * 0.03 }, scale: { delay: reduce ? 0 : (i % 16) * 0.03 }, left: { duration: 0.7, ease: [0.22, 1, 0.36, 1] }, top: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
            >
              {GLYPH[p.type]}{'\uFE0E'}
            </motion.span>
          );
        })}
        <div className="files" aria-hidden="true">{'abcdefgh'.split('').map((f) => <span key={f}>{f}</span>)}</div>
        <div className="ranks" aria-hidden="true">{[8, 7, 6, 5, 4, 3, 2, 1].map((r) => <span key={r}>{r}</span>)}</div>
      </div>

      <div className="eval" role="img" aria-label={`${t.evalAria} : ${evalv >= 0 ? '+' : ''}${evalv.toFixed(1)}`}>
        <div className="eval-labels"><span>{t.black}</span><span className="eval-value">{evalv >= 0 ? '+' : ''}{evalv.toFixed(1)}</span><span>{t.white}</span></div>
        <div className="eval-bar"><motion.span className="eval-fill" animate={{ height: `${whiteShare}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} /><span className="eval-mid" /></div>
      </div>

      <p className="moves">
        <span>
          {MOVES.map((m, i) => (
            <span key={i} className={i === ply - 1 ? 'on' : i < ply ? 'past' : ''}>{i % 2 === 0 ? `${i / 2 + 1}. ` : ''}{t.san[i]}{' '}</span>
          ))}
        </span>
        <span className="muted">{t.opening}</span>
      </p>
    </div>
  );
}

// Camp qui joue chaque ouverture, dans l'ordre de passion.openings.names.
const OPENING_SIDES = ['white', 'black', 'white', 'black', 'white', 'black'] as const;
const CHESS_PROFILE = 'https://www.chess.com/member/bobby-pro';

export function PassionPage() {
  const t = useT().passion;
  const { mind, openings, quote } = t;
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
            <div><dt>{t.elo}</dt><dd className="mono elo">1500</dd></div>
            <div><dt>{t.practice}</dt><dd>{t.practiceValue}</dd></div>
            <div><dt>{t.profile}</dt><dd className="profile-links"><a href={CHESS_PROFILE} target="_blank" rel="noreferrer">Chess.com ↗</a></dd></div>
          </dl>
        </div>
        <Board />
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
              {mind.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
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
