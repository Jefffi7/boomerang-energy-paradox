import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { WattsonMood } from '../types';

const MOOD_COLOR: Record<WattsonMood, string> = {
  idle: '#22e6ff',
  happy: '#4ade80',
  sad: '#fbbf24',
  thinking: '#a78bfa',
  shocked: '#f87171',
};

/** WATTSON: a small SVG robot whose face reacts to the game state. */
export function WattsonRobot({ mood = 'idle', size = 96 }: { mood?: WattsonMood; size?: number }) {
  const c = MOOD_COLOR[mood];
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    const id = window.setInterval(() => {
      setBlink(true);
      window.setTimeout(() => setBlink(false), 140);
    }, 3200 + Math.random() * 1500);
    return () => window.clearInterval(id);
  }, []);

  const eyeH = blink ? 1 : mood === 'happy' ? 5 : mood === 'shocked' ? 11 : 9;
  const mouth =
    mood === 'happy'
      ? 'M40 66 Q50 75 60 66'
      : mood === 'sad'
        ? 'M40 71 Q50 63 60 71'
        : mood === 'shocked'
          ? 'M46 66 Q50 74 54 66 Q50 62 46 66'
          : mood === 'thinking'
            ? 'M42 69 L58 67'
            : 'M41 68 Q50 72 59 68';

  return (
    <motion.svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 100 115"
      className="drop-shadow-[0_0_14px_rgba(34,230,255,0.45)]"
      animate={{ y: [0, -5, 0], rotate: mood === 'shocked' ? [0, -4, 4, 0] : 0 }}
      transition={{ duration: mood === 'shocked' ? 0.5 : 3.5, repeat: Infinity, ease: 'easeInOut' }}
      aria-label={`WATTSON the robot, feeling ${mood}`}
      role="img"
    >
      <defs>
        <linearGradient id="wbody" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1e2a5a" />
          <stop offset="1" stopColor="#0b1233" />
        </linearGradient>
      </defs>
      {/* antenna */}
      <line x1="50" y1="8" x2="50" y2="22" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
      <motion.circle
        cx="50"
        cy="7"
        r="5"
        fill={c}
        animate={{ opacity: [1, 0.4, 1] }}
        transition={{ duration: 1.4, repeat: Infinity }}
        style={{ filter: `drop-shadow(0 0 6px ${c})` }}
      />
      {/* a sprout: even WATTSON is a little overgrown */}
      <path d="M62,24 C62,16 68,11 76,11 C74,18 69,22 62,24Z" fill="#4fbf6a" />
      <path d="M62,24 C60,18 55,15 50,16 C52,21 56,24 62,24Z" fill="#2f7d4a" />
      {/* ears */}
      <rect x="10" y="40" width="8" height="18" rx="3" fill="#334155" />
      <rect x="82" y="40" width="8" height="18" rx="3" fill="#334155" />
      {/* head */}
      <rect x="16" y="22" width="68" height="60" rx="18" fill="url(#wbody)" stroke={c} strokeOpacity="0.6" strokeWidth="2" />
      {/* visor */}
      <rect x="24" y="32" width="52" height="42" rx="12" fill="#030712" />
      {/* eyes */}
      <rect x="33" y={50 - eyeH / 2} width="11" height={eyeH} rx="3" fill={c} style={{ filter: `drop-shadow(0 0 4px ${c})` }} />
      <rect x="56" y={50 - eyeH / 2} width="11" height={eyeH} rx="3" fill={c} style={{ filter: `drop-shadow(0 0 4px ${c})` }} />
      {mood === 'thinking' && <circle cx="72" cy="38" r="2" fill={c} />}
      {/* mouth */}
      <path d={mouth} stroke={c} strokeWidth="2.5" fill={mood === 'shocked' ? c : 'none'} strokeLinecap="round" />
      {/* body */}
      <rect x="32" y="84" width="36" height="24" rx="8" fill="url(#wbody)" stroke={c} strokeOpacity="0.4" strokeWidth="1.5" />
      <path d="M52 88 L46 97 H51 L48 105 L55 95 H50 Z" fill={c} />
    </motion.svg>
  );
}

/** Speech bubble + robot. Animates when the message changes. */
export function WattsonAssistant({
  message,
  mood = 'idle',
  size = 80,
  compact = false,
  className = '',
}: {
  message: string;
  mood?: WattsonMood;
  size?: number;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <div className="shrink-0">
        <WattsonRobot mood={mood} size={size} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={message}
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="relative mb-4 flex-1 rounded-2xl rounded-bl-sm border border-cyan-glow/30 bg-lab-800/90 px-4 py-3 shadow-glow"
          aria-live="polite"
        >
          <p className="label mb-1 text-cyan-300">WATTSON</p>
          <p className={`${compact ? 'text-sm' : 'text-sm sm:text-base'} leading-relaxed text-slate-100`}>{message}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
