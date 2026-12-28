/*
 * L'échiquier de la page Passion : il rejoue des parties de Kevin, vues de son côté.
 * Dès que le visiteur déplace une pièce, la partie s'arrête et il joue la suite contre un petit adversaire.
 * Les pièces se déplacent par transform (CSS), sans re-calcul de mise en page.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useReducedMotion } from 'motion/react';
import { ChessGrid } from './motion';
import { useLang, useT } from '../i18n';
import { openingName } from '../data/openings';
import type { Game } from '../data/games';
import { inCheck, kingSquare, legalMoves, LETTERS, squareName, status, type Move, type Side } from '../lib/chess.ts';
import type { Analysis } from '../lib/chessEngine.ts';
import { createBrain, type Brain } from '../lib/chessBrain';
import { advance, replay, type Frame } from '../lib/chessFrames';

const GLYPH = ['', '\u265F', '\u265E', '\u265D', '\u265C', '\u265B', '\u265A'];
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ''));
/** Durée d'un coup : l'ouverture défile plus vite, la position finale reste affichée. */
const pace = (ply: number, last: number) => (ply === last ? 5200 : ply === 0 ? 1400 : ply < 10 ? 800 : 1200);

export function ChessBoard({ games }: { games: Game[] }) {
  const all = useT(), lang = useLang();
  const t = all.passion, b = t.board;
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const brain = useRef<Brain | null>(null);

  const [ready, setReady] = useState(false);
  const onGridDone = useCallback(() => setReady(true), []);
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);
  const [ply, setPly] = useState(0);
  const [playing, setPlaying] = useState(!reduce);
  const [flipped, setFlipped] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [cursor, setCursor] = useState(52);
  /** Suite jouée par le visiteur, à partir de la position où il a pris la main ; null pendant la partie de Kevin. */
  const [line, setLine] = useState<Frame[] | null>(null);
  const [human, setHuman] = useState<Side>(1);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  // Des parties plus récentes peuvent arriver du serveur : on les prend au début d'une partie, jamais au milieu.
  const [list, setList] = useState(games);
  useEffect(() => { if (ply === 0 && !line) setList(games); }, [games, ply, line]);

  const game = list[Math.min(index, list.length - 1)];
  const frames = useMemo(() => replay(game.moves), [game]);
  const last = frames.length - 1;
  const frame = line ? line[line.length - 1] : frames[Math.min(ply, last)];
  const { pos, move } = frame;
  const state = useMemo(() => status(pos), [pos]);
  const moves = useMemo(() => legalMoves(pos), [pos]);
  const thinking = line !== null && state === 'playing' && pos.turn !== human;
  const targets = selected === null ? [] : moves.filter((m) => m.from === selected);
  const down = (game.side === 'black') !== flipped; // noirs en bas
  const at = (sq: number) => (down ? 63 - sq : sq);
  const place = (sq: number) => `translate(${(at(sq) & 7) * 100}%, ${(at(sq) >> 3) * 100}%)`;

  useEffect(() => { brain.current = createBrain(); return () => brain.current?.close(); }, []);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Déroulé automatique : en pause hors écran, pendant une sélection et quand le visiteur a pris la main.
  useEffect(() => {
    if (!ready || !playing || !visible || line || selected !== null) return;
    const id = window.setTimeout(() => {
      if (ply < last) setPly(ply + 1);
      else { setIndex((index + 1) % list.length); setPly(0); setFlipped(false); }
    }, pace(ply, last));
    return () => window.clearTimeout(id);
  }, [ready, playing, visible, line, selected, ply, last, index, list.length]);

  // Une pièce sélectionnée puis oubliée ne bloque pas la partie.
  useEffect(() => {
    if (selected === null || line) return;
    const id = window.setTimeout(() => setSelected(null), 12000);
    return () => window.clearTimeout(id);
  }, [selected, line]);

  useEffect(() => {
    if (!visible) return;
    let live = true;
    brain.current?.ask(pos, 90).then((a) => { if (live) setAnalysis(a); });
    return () => { live = false; };
  }, [pos, visible]);

  useEffect(() => {
    if (!thinking) return;
    let live = true;
    const pause = new Promise((r) => window.setTimeout(r, 550));
    Promise.all([brain.current!.ask(pos, 350), pause]).then(([a]) => {
      if (live && a.move) setLine((l) => l && [...l, advance(l[l.length - 1], a.move!)]);
    });
    return () => { live = false; };
  }, [thinking, pos]);

  const go = (m: Move) => {
    if (!line) setHuman(pos.turn);
    setLine([...(line ?? [frame]), advance(frame, m)]);
    setSelected(null);
  };
  /** Prend une pièce du camp au trait. Pendant la partie, une pièce de l'autre camp fait revenir d'un coup en arrière. */
  const grab = (sq: number): boolean => {
    const piece = frame.pieces.find((p) => p.sq === sq);
    if (!piece || thinking || (line && state !== 'playing')) return false;
    if (piece.side === pos.turn) { setSelected(sq); return true; }
    if (line || ply === 0) return false;
    setPly(ply - 1);
    setSelected(frames[ply - 1].pieces.find((p) => p.id === piece.id)!.sq);
    return true;
  };
  const press = (sq: number) => {
    const m = targets.find((x) => x.to === sq);
    if (m) go(m);
    else if (selected === sq || !grab(sq)) setSelected(null);
  };

  // Glisser à la souris ; au doigt, on touche la pièce puis la case, pour ne pas bloquer le défilement de la page.
  const drag = useRef<{ id: number; from: number; moved: boolean; fresh: boolean } | null>(null);
  /** La souris a déjà traité cet appui : le clic qui suit ne doit pas le refaire. */
  const handled = useRef(false);
  const squareAt = (e: PointerEvent) => {
    const r = board.current!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * 8), y = Math.floor(((e.clientY - r.top) / r.height) * 8);
    return x < 0 || x > 7 || y < 0 || y > 7 ? null : at(y * 8 + x);
  };
  const pieceEl = (id: number) => board.current!.querySelector<HTMLElement>(`[data-piece="${id}"]`);
  const onPointerDown = (e: PointerEvent) => {
    handled.current = false;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const sq = squareAt(e);
    if (sq === null || targets.some((m) => m.to === sq)) return;
    const piece = frame.pieces.find((p) => p.sq === sq);
    const fresh = selected !== sq;
    if (piece && grab(sq)) { handled.current = true; drag.current = { id: piece.id, from: sq, moved: false, fresh }; }
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current, el = d && pieceEl(d.id);
    if (!d || !el) return;
    if (!d.moved) { d.moved = true; el.classList.add('dragged'); board.current!.setPointerCapture(e.pointerId); }
    const r = board.current!.getBoundingClientRect(), half = r.width / 16;
    el.style.transform = `translate(${e.clientX - r.left - half}px, ${e.clientY - r.top - half}px)`;
  };
  const onPointerUp = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) { if (d && !d.fresh) setSelected(null); return; }
    const el = pieceEl(d.id), sq = squareAt(e);
    const m = sq === null ? undefined : targets.find((x) => x.to === sq);
    if (el) {
      const home = frame.pieces.find((p) => p.id === d.id);
      el.style.transform = place(m ? m.to : home?.sq ?? d.from);
      requestAnimationFrame(() => el.classList.remove('dragged'));
    }
    if (m) go(m);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
    if (e.key === 'Escape') setSelected(null);
    if (!delta) return;
    e.preventDefault();
    const from = at(cursor), to = from + delta;
    if (to < 0 || to > 63 || (Math.abs(delta) === 1 && to >> 3 !== from >> 3)) return;
    setCursor(at(to));
    board.current!.querySelector<HTMLElement>(`[data-square="${at(to)}"]`)?.focus();
  };

  const open = (i: number) => { setIndex(i); setPly(0); setLine(null); setSelected(null); setFlipped(false); setPlaying(!reduce); };
  const turnTo = (n: number) => { setPly(n); setSelected(null); setPlaying(false); };
  const undo = () => {
    if (!line) return;
    const rest = line.slice(0, line.length - (pos.turn === human && line.length > 2 ? 2 : 1));
    setSelected(null);
    if (rest.length > 1) setLine(rest); else { setLine(null); setPlaying(false); }
  };
  const resume = () => { setLine(null); setSelected(null); setPlaying(true); };

  // ----- affichage -----
  const localSan = (san: string) => san.replace(/[KQRBN]/g, (c) => b.letters[c as keyof typeof b.letters]);
  const sans = line ? [...game.moves.slice(0, ply), ...line.slice(1).map((f) => f.san)] : game.moves.slice(0, last);
  const current = line ? sans.length : ply;
  const first = Math.max(0, Math.floor((current - 1) / 2) * 2 - 4);
  const checked = inCheck(pos) ? kingSquare(pos.board, pos.turn) : -1;

  const pawns = analysis ? analysis.score / 100 : 0;
  const mated = state === 'checkmate';
  const lead = mated ? -pos.turn * 99 : analysis?.mate ? Math.sign(analysis.score) * 99 : pawns;
  const share = Math.max(0.03, Math.min(0.97, 1 / (1 + Math.exp(-lead * 0.4))));
  const shown = Math.abs(lead) === 99 ? `${lead > 0 ? '+' : '−'}#` : `${lead < 0 ? '−' : '+'}${Math.abs(lead).toFixed(1)}`;

  const message = !line ? '' : state === 'checkmate' ? (pos.turn === human ? b.lost : b.won) : state !== 'playing' ? b.drawn : thinking ? b.thinking : checked >= 0 ? b.check : b.yours;
  const date = new Intl.DateTimeFormat(all.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(game.date));
  const details = [b.result[game.result], b.speed[game.speed], game.me && game.foe ? fill(b.versus, { me: game.me, foe: game.foe }) : '', date].filter(Boolean).join(' · ');

  return (
    <div className="board-wrap" ref={wrap}>
      <div className={`board${ready || reduce ? ' is-ready' : ''}`} ref={board} role="group" aria-label={b.label}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onKeyDown={onKeyDown}>
        <ChessGrid onDone={onGridDone} />
        <div className="squares">
          {Array.from({ length: 64 }, (_, i) => {
            const sq = at(i), piece = frame.pieces.find((p) => p.sq === sq);
            const target = targets.some((m) => m.to === sq);
            const cls = [sq === selected && 'sel', target && (piece ? 'take' : 'dot'), move && (sq === move.from || sq === move.to) && 'last', sq === checked && 'check'].filter(Boolean).join(' ');
            const what = piece ? fill(b.piece[piece.side === 1 ? 'white' : 'black'], { piece: b.pieces[piece.type] }) : b.empty;
            return (
              <button key={i} type="button" data-square={sq} className={cls || undefined} tabIndex={sq === cursor ? 0 : -1} aria-pressed={sq === selected}
                aria-label={`${squareName(sq)}, ${what}`} onFocus={() => setCursor(sq)}
                onClick={(e) => { if (e.detail === 0 || !handled.current) press(sq); }} />
            );
          })}
        </div>
        {frame.pieces.map((p) => (
          <span key={p.id} data-piece={p.id} aria-hidden="true" style={{ transform: place(p.sq) }}
            className={`piece ${p.side === 1 ? 'white' : 'black'}${LETTERS[p.type] === 'P' ? ' pawn' : ''}${move && p.sq === move.to ? ' moved' : ''}`}>
            {GLYPH[p.type]}{'\uFE0E'}
          </span>
        ))}
        <div className="files" aria-hidden="true">{[...(down ? 'hgfedcba' : 'abcdefgh')].map((f) => <span key={f}>{f}</span>)}</div>
        <div className="ranks" aria-hidden="true">{[...(down ? '12345678' : '87654321')].map((r) => <span key={r}>{r}</span>)}</div>
      </div>

      <div className={`eval${down ? ' flip' : ''}`} role="img" aria-label={`${t.evalAria} : ${shown}`}>
        <div className="eval-labels"><span>{t.black}</span><span className="eval-value">{shown}</span><span>{t.white}</span></div>
        <div className="eval-bar"><span className="eval-fill" style={{ transform: `scaleY(${share})` }} /><span className="eval-mid" /></div>
      </div>

      <div className="board-panel">
        <div className="board-tools">
          <button type="button" onClick={() => (line ? undo() : turnTo(Math.max(0, ply - 1)))} disabled={line ? thinking : ply === 0} aria-label={line ? b.undo : b.back} title={line ? b.undo : b.back}><Icon d="M12 4 5 10l7 6" /></button>
          {line
            ? <button type="button" className="wide" onClick={resume}>{b.resume}</button>
            : <>
              <button type="button" onClick={() => { if (ply === last) setPly(0); setSelected(null); setPlaying(!playing); }} aria-label={playing ? b.pause : b.play} title={playing ? b.pause : b.play}>{playing ? <Icon d="M7 4v12M13 4v12" /> : <Icon d="M6 4l10 6-10 6z" />}</button>
              <button type="button" onClick={() => turnTo(Math.min(last, ply + 1))} disabled={ply === last} aria-label={b.next} title={b.next}><Icon d="M8 4l7 6-7 6" /></button>
            </>}
          <button type="button" onClick={() => setFlipped(!flipped)} aria-label={b.flip} title={b.flip}><Icon d="M7 16V4M3.5 7.5 7 4l3.5 3.5M13 4v12M9.5 12.5 13 16l3.5-3.5" /></button>
          <p className="moves">
            {sans.slice(first, first + 8).map((san, k) => {
              const i = first + k;
              return <span key={i} className={i === current - 1 ? 'on' : i < current ? 'past' : ''}>{i % 2 === 0 ? `${i / 2 + 1}. ` : ''}{localSan(san)}{' '}</span>;
            })}
          </p>
        </div>
        <div className="board-info">
          <p className="opening">{openingName(game.opening, lang)}</p>
          <p>{details} · <a href={game.url} target="_blank" rel="noreferrer">{b.see} ↗</a></p>
          <p className="board-hint" aria-live="polite">{message || b.hint}</p>
        </div>
        <ol className="game-tabs">
          {list.map((g, i) => (
            <li key={g.url}><button type="button" aria-pressed={g === game} onClick={() => open(i)}>
              <span className={`side ${g.side}`} aria-hidden="true" /><span className="sr-only">{b.game} {i + 1} : </span>{g.side === 'white' ? t.white : t.black}
            </button></li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
