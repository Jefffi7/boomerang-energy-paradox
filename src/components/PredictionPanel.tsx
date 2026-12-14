import { Brain, Target } from 'lucide-react';
import { ENERGY } from '../data/energyForms';
import type { EnergyForm } from '../types';
import { fmtJ } from './ui';

/**
 * PREDICT → OBSERVE → EXPLAIN. Before pressing UNDO, the player guesses
 * how many joules will come back. After the run we compare and explain.
 */
export function PredictionPanel({
  target,
  inputJ,
  value,
  onChange,
  lastPrediction,
  actualJ,
  disabled,
}: {
  target: EnergyForm;
  inputJ: number;
  value: number | null;
  onChange: (v: number) => void;
  /** The prediction that was locked in for the last run (null = none made). */
  lastPrediction: number | null;
  actualJ: number | null;
  disabled?: boolean;
}) {
  const t = ENERGY[target];
  const diff = lastPrediction !== null && actualJ !== null ? Math.round(Math.abs(lastPrediction - actualJ) * 10) / 10 : null;

  let feedback = '';
  if (diff !== null && actualJ !== null && lastPrediction !== null) {
    if (lastPrediction >= inputJ && actualJ < inputJ) feedback = 'You expected a perfect return. Most people do! That expectation is exactly the paradox this lab is about.';
    else if (diff <= 10) feedback = 'Great intuition! Your mental model of energy losses is spot on.';
    else if (lastPrediction > actualJ) feedback = 'Too optimistic. Real conversions transfer more to the surroundings than we expect.';
    else feedback = 'Too pessimistic. This tool is better at this conversion than you guessed.';
  }

  return (
    <div className="w-full">
      <p className="label mb-3 flex items-center gap-1.5">
        <Brain size={13} className="text-violet-300" /> Predict first
      </p>
      <label htmlFor="predict" className="block text-xs text-slate-300">
        How many joules will come back as <b style={{ color: t.color }}>{t.short.toLowerCase()} energy</b>?
      </label>
      <div className="mt-2 flex items-center gap-3">
        <input
          id="predict"
          type="range"
          min={0}
          max={inputJ}
          step={5}
          value={value ?? 50}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`w-full accent-violet-400 ${value === null ? 'opacity-50' : ''}`}
        />
        <span className="w-14 shrink-0 text-right font-mono text-sm font-bold text-violet-200">{value === null ? '?' : fmtJ(value)}</span>
      </div>
      <p className="mt-1 text-[11px] text-slate-500">{value === null ? 'Move the slider to lock in a guess (+50 RP if within 10 J).' : 'Guess locked in for your next UNDO.'}</p>

      {diff !== null && (
        <div className="mt-3 rounded-2xl border border-violet-400/25 bg-violet-500/5 p-2.5 text-xs">
          <p className="flex items-center gap-1.5 font-semibold text-violet-200">
            <Target size={13} /> Predicted {fmtJ(lastPrediction!)} · actual {fmtJ(actualJ!)} · off by {fmtJ(diff)}
          </p>
          <p className="mt-1 text-slate-300">{feedback}</p>
        </div>
      )}
      {lastPrediction === null && actualJ !== null && <p className="mt-3 text-[11px] text-slate-500">No guess for that run. Try predicting before the next UNDO.</p>}
    </div>
  );
}
