import { motion } from 'framer-motion';
import { ENERGY } from '../data/energyForms';
import type { ExperimentResult } from '../types';
import { fmtJ } from './ui';

/** Three plain-language steps: what went in, what was undone, what wasn't (and where it went). */
export function UndoBreakdown({ result }: { result: ExperimentResult }) {
  const t = ENERGY[result.target];
  const notUndone = result.finalPackets.filter((p) => p.role !== 'recovered');
  const steps = [
    {
      n: 1,
      title: 'Sent back',
      body: (
        <>
          {fmtJ(result.input.joules)} of {ENERGY[result.input.form].short.toLowerCase()} energy
          {result.totalInputJ > result.input.joules && <> + {fmtJ(result.totalInputJ - result.input.joules)} of extra work borrowed from outside</>}
        </>
      ),
      color: 'text-cyan-200',
    },
    {
      n: 2,
      title: 'Came back',
      body: result.recoveredJ > 0 ? <>{fmtJ(result.recoveredJ)} came back as {t.short.toLowerCase()} energy ✓</> : <>0 J came back as {t.short.toLowerCase()} energy ✕</>,
      color: result.recoveredJ > 0 ? 'text-emerald-300' : 'text-red-300',
    },
    {
      n: 3,
      title: 'Got lost',
      body:
        notUndone.length === 0 ? (
          <>Nothing. Every joule came back.</>
        ) : (
          <>
            {notUndone.map((p, i) => (
              <span key={i}>
                {i > 0 && ', '}
                {fmtJ(p.joules)} {ENERGY[p.form].short.toLowerCase()} → {(p.destination ?? "surroundings").toLowerCase()}
              </span>
            ))}
            . <b className="text-white">Still exists</b>, just not where we wanted it.
          </>
        ),
      color: 'text-orange-300',
    },
  ];
  return (
    <ol className="grid gap-2 sm:grid-cols-3">
      {steps.map((s, i) => (
        <motion.li
          key={s.n}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + i * 0.35 }}
          className="rounded-3xl border border-white/10 bg-white/[0.03] p-3"
        >
          <p className={`label mb-1 ${s.color}`}>
            {s.n} · {s.title}
          </p>
          <p className="text-xs leading-relaxed text-slate-300">{s.body}</p>
        </motion.li>
      ))}
    </ol>
  );
}
