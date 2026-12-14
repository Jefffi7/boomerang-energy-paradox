import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { Gauge } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ExperimentResult } from '../types';
import { fmtJ } from './ui';

function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const mv = useMotionValue(0);
  const [display, setDisplay] = useState('0');
  const rounded = useTransform(mv, (v) => (Math.round(v * 10) / 10).toString());
  useEffect(() => {
    const unsub = rounded.on('change', setDisplay);
    const c = animate(mv, value, { duration: 1.1, ease: 'easeOut' });
    return () => {
      c.stop();
      unsub();
    };
  }, [value, mv, rounded]);
  return (
    <>
      {display}
      {suffix}
    </>
  );
}

const effColor = (e: number) => (e >= 80 ? '#4ade80' : e >= 40 ? '#22e6ff' : e > 0 ? '#fbbf24' : '#f87171');

/** THE UNDO METER — recovery efficiency gauge driven entirely by the computed result. */
export function UndoMeter({ result, large = false }: { result: ExperimentResult | null; large?: boolean }) {
  const eff = result?.efficiency ?? 0;
  const color = effColor(eff);
  const size = large ? 210 : 170;
  const r = size / 2 - 14;
  const C = 2 * Math.PI * r;

  const rows: { label: string; value: string; color: string }[] = [
    { label: 'Total energy input', value: result ? fmtJ(result.totalInputJ) : '—', color: 'text-cyan-200' },
    { label: 'Useful energy recovered', value: result ? fmtJ(result.recoveredJ) : '—', color: 'text-emerald-300' },
    { label: 'Transferred / dissipated', value: result ? fmtJ(result.transferredJ) : '—', color: 'text-orange-300' },
  ];
  if (result && result.unconvertedJ > 0) rows.push({ label: 'Unconverted (no conversion)', value: fmtJ(result.unconvertedJ), color: 'text-red-300' });

  return (
    <div>
      <p className="label mb-3 flex items-center gap-2">
        <Gauge size={13} className="text-cyan-300" /> The Comeback Meter
      </p>
      <div className="flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
            <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.07)" strokeWidth="12" fill="none" />
            {/* tick ring */}
            <circle cx={size / 2} cy={size / 2} r={r + 9} stroke="rgba(34,230,255,0.15)" strokeWidth="1" strokeDasharray="2 6" fill="none" />
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={color}
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={C}
              initial={{ strokeDashoffset: C }}
              animate={{ strokeDashoffset: C * (1 - eff / 100) }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              style={{ filter: `drop-shadow(0 0 8px ${color})` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display font-bold" style={{ color, fontSize: large ? 40 : 32 }}>
              {result ? <AnimatedNumber value={eff} suffix="%" /> : '--'}
            </span>
            <span className="label mt-1 text-[10px]">Recovery</span>
          </div>
        </div>
        <div className="w-full space-y-2">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.03] px-3 py-2 ring-1 ring-white/5">
              <span className="text-xs text-slate-400">{row.label}</span>
              <span className={`font-mono text-sm font-semibold ${row.color}`}>{row.value}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 rounded-2xl border border-white/5 bg-lab-950/50 px-3 py-2 text-center font-mono text-[11px] text-slate-400">
        Recovery Efficiency = (Useful Energy Recovered ÷ Energy Input) × 100
        {result && (
          <span className="mt-1 block text-slate-300">
            = ({fmtJ(result.recoveredJ)} ÷ {fmtJ(result.totalInputJ)}) × 100 = <span style={{ color }}>{result.efficiency}%</span>
          </span>
        )}
      </div>
    </div>
  );
}
