import { motion } from 'framer-motion';
import { History } from 'lucide-react';
import { ENERGY } from '../data/energyForms';
import type { EnergyForm } from '../types';
import { fmtJ } from './ui';

/**
 * Timeline from BEFORE (the original energy form) to NOW (after the
 * conversion). An undo pulls the cursor back toward BEFORE by the
 * recovery %: the gap that remains is what could not be undone.
 */
export function RewindTimeline({
  before,
  now,
  nowJ,
  pct,
  running,
  naive,
  lostJ,
}: {
  before: EnergyForm;
  now: EnergyForm;
  nowJ: number;
  pct: number | null;
  running: boolean;
  /** True right after an UNDO with no tool chosen. */
  naive: boolean;
  lostJ?: number;
}) {
  const b = ENERGY[before];
  const n = ENERGY[now];
  // cursor position: 100 = NOW (right), 0 = fully undone (left)
  const pos = pct === null ? 100 : 100 - pct;

  return (
    <div className="w-full">
      <p className="label mb-3 flex items-center gap-1.5">
        <History size={13} className="text-cyan-300" /> Rewind timeline
      </p>
      <div className="relative px-2 pb-2 pt-1">
        <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider">
          <span style={{ color: b.color }}>Before</span>
          <span style={{ color: n.color }}>Now</span>
        </div>
        <div className="relative mt-2 h-3 rounded-full" style={{ background: `linear-gradient(90deg, ${b.color}55, ${n.color}55)` }}>
          {/* the part that was successfully undone */}
          {pct !== null && !running && (
            <motion.div
              className="absolute inset-y-0 right-0 rounded-full"
              style={{ background: `repeating-linear-gradient(135deg, ${b.color}, ${b.color} 6px, transparent 6px, transparent 10px)` }}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          )}
          {/* time cursor */}
          <motion.div
            className="absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-lab-950 shadow-glow"
            animate={
              running
                ? { left: ['100%', '70%', '100%', '80%', '100%'] }
                : naive
                  ? { left: ['100%', '96%', '100%', '97%', '100%'] }
                  : { left: `${pos}%` }
            }
            transition={running ? { duration: 1.2, repeat: Infinity } : { duration: naive ? 0.5 : 1, ease: 'easeOut' }}
          />
        </div>
        <div className="mt-2 flex justify-between gap-2 text-[11px]">
          <span className="text-slate-300">{b.label}</span>
          <span className="text-right text-slate-300">
            {fmtJ(nowJ)} {n.short.toLowerCase()}
          </span>
        </div>
      </div>
      <p className="mt-1 min-h-[34px] text-center text-xs leading-snug">
        {running ? (
          <span className="text-cyan-200">Rewinding… trying to send the energy back.</span>
        ) : naive ? (
          <span className="text-red-300">The cursor didn’t move. Time doesn’t run backwards. Choose a comeback tool.</span>
        ) : pct === null ? (
          <span className="text-slate-400">Press UNDO and see how much comes back.</span>
        ) : (
          <span className={pct >= 99.9 ? 'text-emerald-300' : 'text-slate-300'}>
            You got <b className="text-white">{pct}%</b> of the way back.
            {lostJ !== undefined && lostJ > 0 && <> {fmtJ(lostJ)} didn’t come back as {b.short.toLowerCase()} energy.</>}
          </span>
        )}
      </p>
    </div>
  );
}
