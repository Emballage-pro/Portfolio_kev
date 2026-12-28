import type { Position } from './chess.ts';
import { analyse, type Analysis } from './chessEngine.ts';

type Job = { position: Position; ms: number; done: (a: Analysis) => void };

/** Accès à l'adversaire : dans un worker, ou sur place avec une recherche très courte si le worker est refusé. */
export function createBrain() {
  const jobs = new Map<number, Job>();
  let next = 0;
  let worker: Worker | null = null;
  const here = (id: number) => {
    const job = jobs.get(id);
    if (job && jobs.delete(id)) job.done(analyse(job.position, Math.min(job.ms, 40)));
  };
  try {
    worker = new Worker(new URL('./chess.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<{ id: number; analysis: Analysis }>) => {
      const job = jobs.get(e.data.id);
      if (job && jobs.delete(e.data.id)) job.done(e.data.analysis);
    };
    worker.onerror = () => { worker = null; [...jobs.keys()].forEach(here); };
  } catch { /* worker refusé : on calcule sur place */ }
  return {
    ask: (position: Position, ms: number) => new Promise<Analysis>((done) => {
      const id = next++;
      jobs.set(id, { position, ms, done });
      if (worker) worker.postMessage({ id, position, ms }); else window.setTimeout(() => here(id));
    }),
    close: () => { jobs.clear(); worker?.terminate(); },
  };
}
export type Brain = ReturnType<typeof createBrain>;
