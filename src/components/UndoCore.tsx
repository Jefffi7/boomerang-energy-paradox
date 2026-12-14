import { Boomerang } from './ui';
import { motion, useAnimationControls } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { play } from '../lib/sound';

// ─────────────────────────────────────────────────────────────
//  THE UNDO CORE — the hero of the game.
//  Hold it to charge an undo (release early = cancel). Keyboard:
//  Enter/Space fires it, and Ctrl+Z / ⌘+Z fires the main one
//  anywhere on the page.
// ─────────────────────────────────────────────────────────────

const HOLD_MS = 850;

interface Props {
  onFire: () => void;
  running?: boolean;
  /** Recovery % of the last undo, or null before any attempt. */
  resultPct?: number | null;
  /** Whether the last undo hit the target form with the right tool. */
  resultOk?: boolean;
  /** Increment to make the core shake (e.g. a failed or "naive" undo). */
  shakeKey?: number;
  size?: number;
  /** Register the global Ctrl+Z shortcut (only one core per page should). */
  hotkey?: boolean;
  caption?: string;
}

export function UndoCore({ onFire, running = false, resultPct = null, resultOk = false, shakeKey = 0, size = 180, hotkey = false, caption }: Props) {
  const [charge, setCharge] = useState(0);
  const raf = useRef(0);
  const start = useRef(0);
  const controls = useAnimationControls();
  const fireRef = useRef(onFire);
  fireRef.current = onFire;

  const fire = useCallback(() => {
    if (running) return;
    setCharge(0);
    fireRef.current();
  }, [running]);

  const tick = useCallback(() => {
    const p = Math.min(1, (performance.now() - start.current) / HOLD_MS);
    setCharge(p);
    if (p >= 1) {
      cancelAnimationFrame(raf.current);
      fire();
      return;
    }
    raf.current = requestAnimationFrame(tick);
  }, [fire]);

  const begin = () => {
    if (running) return;
    play('select');
    start.current = performance.now();
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
  };
  const cancel = () => {
    cancelAnimationFrame(raf.current);
    setCharge(0);
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  useEffect(() => {
    if (shakeKey > 0) void controls.start({ x: [0, -10, 10, -7, 7, -3, 0], transition: { duration: 0.5 } });
  }, [shakeKey, controls]);

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        fire();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hotkey, fire]);

  const r = size / 2 - 10;
  const C = 2 * Math.PI * r;
  const color = resultPct === null ? '#22e6ff' : resultOk ? '#4ade80' : resultPct > 0 ? '#fbbf24' : '#f87171';

  return (
    <div className="flex flex-col items-center">
      <motion.div animate={controls} className="relative" style={{ width: size, height: size }}>
        {/* arcade-box bezel */}
        <span className="absolute inset-[4px] rounded-full border-2 border-[#6b5232] bg-[radial-gradient(circle_at_50%_40%,#4a3a28,#241a12_75%)] shadow-[inset_0_4px_10px_rgba(0,0,0,0.6),0_6px_0_#1a120c]" aria-hidden />
        {/* invitation pulse */}
        {!running && resultPct === null && charge === 0 && (
          <span className="absolute inset-3 animate-pulse-ring rounded-full border-2 border-cyan-glow/60" aria-hidden />
        )}
        {/* counter-rotating outer ring */}
        <span
          className={`absolute inset-0 rounded-full border border-dashed border-cyan-glow/40 ${running ? 'animate-[spinSlow_0.8s_linear_infinite_reverse]' : 'animate-[spinSlow_14s_linear_infinite_reverse]'}`}
          aria-hidden
        />
        <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.06)" strokeWidth="8" fill="none" />
          {/* last result arc (drawn counter-clockwise: an undo runs backwards) */}
          {resultPct !== null && !running && (
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={color}
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={C}
              initial={{ strokeDashoffset: -C }}
              animate={{ strokeDashoffset: -C * (1 - resultPct / 100) }}
              transition={{ duration: 1, ease: 'easeOut' }}
              style={{ filter: `drop-shadow(0 0 6px ${color})` }}
            />
          )}
          {/* charge arc */}
          {charge > 0 && (
            <circle cx={size / 2} cy={size / 2} r={r} stroke="#e0fbff" strokeWidth="8" strokeLinecap="round" fill="none" strokeDasharray={C} strokeDashoffset={-C * (1 - charge)} />
          )}
        </svg>
        <button
          type="button"
          onPointerDown={(e) => {
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              /* some pointers (e.g. synthetic ones) can't be captured; holding still works */
            }
            begin();
          }}
          onPointerUp={cancel}
          onPointerCancel={cancel}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fire();
            }
          }}
          onContextMenu={(e) => e.preventDefault()}
          disabled={running}
          aria-label="UNDO: hold to reverse the energy conversion (or press Enter, or Ctrl+Z)"
          className="absolute inset-x-[18px] bottom-[24px] top-[14px] flex touch-none select-none flex-col items-center justify-center rounded-full border-2 border-[#a5fbff] bg-[radial-gradient(circle_at_40%_26%,#d9feff_0%,#4fe3ee_20%,#0e8fa3_58%,#064450_100%)] text-white shadow-[0_10px_0_#04323a,0_18px_28px_rgba(0,0,0,0.55),inset_0_-10px_18px_rgba(0,0,0,0.35)] transition-all duration-100 hover:brightness-110 active:translate-y-[8px] active:shadow-[0_2px_0_#04323a,0_6px_12px_rgba(0,0,0,0.5),inset_0_-6px_14px_rgba(0,0,0,0.35)] disabled:cursor-wait"
          style={{ filter: charge > 0 ? `drop-shadow(0 0 ${10 + charge * 26}px rgba(34,230,255,${0.5 + charge * 0.5}))` : 'drop-shadow(0 0 14px rgba(34,230,255,0.35))' }}
        >
          <motion.span animate={running ? { rotate: -360 } : { rotate: -charge * 300 }} transition={running ? { repeat: Infinity, duration: 0.5, ease: 'linear' } : { duration: 0 }}>
            <Boomerang size={size * 0.34} />
          </motion.span>
          <span className="mt-0.5 font-display tracking-[0.12em] text-white [text-shadow:0_2px_0_#04323a,0_0_10px_rgba(255,255,255,0.4)]" style={{ fontSize: size * 0.14 }}>
            UNDO
          </span>
          {size >= 140 && (
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#03313a]">
              {running ? 'flying…' : charge > 0 ? 'keep holding' : resultPct !== null ? `last: ${resultPct}%` : 'hold'}
            </span>
          )}
        </button>
      </motion.div>
      {caption && <p className="mt-2 max-w-[220px] text-center text-xs text-slate-400">{caption}</p>}
    </div>
  );
}
