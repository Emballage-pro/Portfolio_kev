/*
 * Petites briques d'animation, dans l'esprit des composants 21st.dev retenus pour la maquette
 * (Text Rotate, Container Scroll, Chess Grid Transition), réécrites avec Motion.
 * Toutes respectent prefers-reduced-motion.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Apparition douce quand l'élément entre dans l'écran. */
export function Reveal({ children, delay = 0, y = 18, className, as = 'div' }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'section' | 'li' | 'article' }) {
  const reduce = useReducedMotion();
  const C = motion[as];
  return (
    <C
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: reduce ? 0.2 : 0.8, delay: reduce ? 0 : delay, ease: EASE }}
    >
      {children}
    </C>
  );
}

/** Text Rotate : les mots se remplacent lettre à lettre. */
export function TextRotate({ words, interval = 2600, className }: { words: string[]; interval?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % words.length), interval);
    return () => window.clearInterval(t);
  }, [reduce, words.length, interval]);
  const word = words[i];
  return (
    <span className={`text-rotate ${className ?? ''}`}>
      <span className="sr-only">{words.join(', ')}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={word} className="text-rotate-word" aria-hidden="true">
          {Array.from(word).map((ch, k) => (
            <motion.span
              key={k}
              className="text-rotate-char"
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '-110%', opacity: 0, transition: { duration: 0.22, delay: k * 0.01 } }}
              transition={{ duration: 0.42, delay: k * 0.025, ease: EASE }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Container Scroll : le panneau se redresse et s'approche au fil du défilement. */
export function ContainerScroll({ header, children }: { header: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [60, 0]);
  return (
    <div ref={ref} className="container-scroll">
      <motion.div className="container-scroll-head" style={reduce ? undefined : { y }}>{header}</motion.div>
      <motion.div className="container-scroll-card" style={reduce ? undefined : { rotateX, scale }}>
        {children}
      </motion.div>
    </div>
  );
}

/** Chess Grid Transition : les cases de l'échiquier se retournent en vague diagonale. */
export function ChessGrid({ size = 8, onDone }: { size?: number; onDone?: () => void }) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!onDone) return;
    const t = window.setTimeout(onDone, reduce ? 0 : 1300);
    return () => window.clearTimeout(t);
  }, [onDone, reduce]);
  const cells = [];
  for (let r = 0; r < size; r++) for (let f = 0; f < size; f++) {
    const dark = (r + f) % 2 === 1;
    cells.push(
      <motion.span
        key={`${r}-${f}`}
        className={`sq ${dark ? 'sq-dark' : 'sq-light'}`}
        initial={reduce ? false : { rotateY: 90, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: (r + f) * 0.045, ease: EASE }}
      />,
    );
  }
  return <div className="chess-grid" aria-hidden="true">{cells}</div>;
}
