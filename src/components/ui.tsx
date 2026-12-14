import { AnimatePresence, motion } from 'framer-motion';
import {
  Atom,
  Battery,
  BatteryCharging,
  Box,
  Cog,
  Factory,
  Flame,
  Lightbulb,
  Snowflake,
  Sun,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { play } from '../lib/sound';
import { ENERGY } from '../data/energyForms';
import type { EnergyForm, IconKey } from '../types';

export const ICONS: Record<IconKey, LucideIcon> = {
  sun: Sun,
  lightbulb: Lightbulb,
  cog: Cog,
  flame: Flame,
  zap: Zap,
  factory: Factory,
  atom: Atom,
  snowflake: Snowflake,
  batteryCharging: BatteryCharging,
  battery: Battery,
  box: Box,
};

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';

const VARIANTS: Record<Variant, string> = {
  primary:
    'border-t border-white/50 bg-gradient-to-b from-[#8ff5d2] via-[#2fd3b4] to-[#0e9f8c] text-[#032019] font-display tracking-wider shadow-[0_5px_0_#0a6457,0_10px_22px_-6px_rgba(20,184,166,0.7)] hover:brightness-110 active:translate-y-[4px] active:shadow-[0_1px_0_#0a6457]',
  secondary:
    'border border-cyan-glow/50 bg-gradient-to-b from-lab-700/90 to-lab-900/95 text-cyan-100 font-display tracking-wider shadow-[0_5px_0_#04201b,inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-cyan-glow/90 hover:text-white active:translate-y-[4px] active:shadow-[0_1px_0_#04201b]',
  ghost: 'text-slate-300 hover:text-white hover:bg-white/5',
  danger:
    'border border-red-300/50 bg-gradient-to-b from-red-500/40 to-red-900/60 text-red-100 font-display tracking-wider shadow-[0_5px_0_#3b0a0a] hover:brightness-125 active:translate-y-[4px] active:shadow-[0_1px_0_#3b0a0a]',
  success:
    'border-t border-white/50 bg-gradient-to-b from-[#d9ff8a] via-[#7ddc4f] to-[#3f9c2a] text-[#132a05] font-display tracking-wider shadow-[0_5px_0_#2b6a1c,0_10px_22px_-6px_rgba(125,220,79,0.6)] hover:brightness-110 active:translate-y-[4px] active:shadow-[0_1px_0_#2b6a1c]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  onClick,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-5 py-2.5 text-sm', lg: 'px-7 py-3.5 text-base sm:text-lg' };
  return (
    <button
      {...rest}
      onClick={(e) => {
        play('click');
        onClick?.(e);
      }}
      className={`inline-flex max-w-full items-center justify-center gap-2 rounded-full text-center font-medium uppercase leading-tight transition-all duration-150 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none ${VARIANTS[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Panel({ children, className = '', strong = false }: { children: ReactNode; className?: string; strong?: boolean }) {
  return <div className={`${strong ? 'glass-strong' : 'glass'} ${className}`}>{children}</div>;
}

export function EnergyBadge({ form, joules, size = 'sm' }: { form: EnergyForm; joules?: number; size?: 'sm' | 'md' }) {
  const m = ENERGY[form];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${m.border} ${m.bg} ${m.text} ${size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'} font-medium`}
    >
      <span aria-hidden>{m.symbol}</span>
      {joules !== undefined && <span className="font-mono">{fmtJ(joules)}</span>}
      {m.short}
    </span>
  );
}

export const fmtJ = (j: number) => `${Number.isInteger(j) ? j : j.toFixed(1)} J`;

export function ProgressBar({ value, max = 100, color = 'from-cyan-400 to-violet-500' }: { value: number; max?: number; color?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/5 ring-1 ring-white/10">
      <motion.div
        className={`h-full rounded-full bg-gradient-to-r ${color}`}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
      />
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            className="glass-strong w-full max-w-md p-6"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="heading text-lg">{title}</h3>
              <button onClick={onClose} className="rounded-2xl p-1 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SimNote({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[11px] italic text-slate-500 ${className}`}>
      All values are illustrative simulation values, not measured device specifications.
    </p>
  );
}

/** The game's mascot shape: a chunky two-tone boomerang. */
export function Boomerang({ size = 24, className = '', color = '#ffcc4d', stripe = '#fff3c2' }: { size?: number; className?: string; color?: string; stripe?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden>
      <path d="M14 74 Q32 30 50 22 Q68 30 86 74" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 5)" />
      <path d="M14 74 Q32 30 50 22 Q68 30 86 74" fill="none" stroke={color} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 70 Q34 34 50 28 Q66 34 82 70" fill="none" stroke={stripe} strokeOpacity="0.7" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 9" />
    </svg>
  );
}

/** Tiny decorative sparkle / star / dot cluster used around titles. */
export function Sparkle({ className = '', color = '#ffcc4d', size = 18 }: { className?: string; color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill={color} />
    </svg>
  );
}

/**
 * Playful title: wobbly gold letters on a round, bouncy bubble, with
 * sparkles and little side "speech bubble" tags instead of boxy wings.
 */
export function HudTitle({ title, left, right, size = 'md' }: { title: string; left?: string; right?: string; size?: 'sm' | 'md' | 'lg' }) {
  const text = { sm: 'text-xl sm:text-2xl', md: 'text-2xl sm:text-4xl', lg: 'text-3xl sm:text-5xl' }[size];
  const tag = (label: string | undefined, tilt: string, color: string) =>
    label ? (
      <span className={`hidden whitespace-nowrap rounded-full px-3.5 py-1 font-display text-xs uppercase tracking-wider text-[#1a1200] shadow-[0_3px_0_rgba(0,0,0,0.35)] sm:inline-block ${tilt}`} style={{ background: color }}>
        {label}
      </span>
    ) : null;
  return (
    <div className="relative mb-2 flex items-center justify-center gap-4">
      {tag(left, '-rotate-6', '#7ee8c7')}
      <div className="relative min-w-0 max-w-full">
        <Sparkle className="absolute -left-4 -top-3 animate-pulse" color="#ffcc4d" />
        <Sparkle className="absolute -right-3 -bottom-2 animate-pulse [animation-delay:0.6s]" color="#e8559a" size={14} />
        <span className="absolute -top-3 right-2 h-3 w-3 rounded-full bg-lime-300 sm:-right-5 sm:-top-2" aria-hidden />
        <div className="rounded-full bg-gradient-to-b from-[#1f4d43] to-[#0d2622] px-8 py-2 shadow-[0_6px_0_rgba(0,0,0,0.35),inset_0_2px_0_rgba(255,255,255,0.12)] ring-4 ring-[#7ee8c7]/25 sm:px-12 sm:py-3">
          <h1 className={`text-gold text-center font-display uppercase leading-tight tracking-wide sm:whitespace-nowrap ${text}`}>{title}</h1>
        </div>
      </div>
      {tag(right, 'rotate-6', '#ffb547')}
    </div>
  );
}

export function SectionTitle({ kicker, title, children }: { kicker?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 text-center">
      <HudTitle title={title} left={kicker} right="BOOMERANG LAB" />
      {children && <p className="mx-auto mt-3 max-w-2xl text-slate-300">{children}</p>}
    </div>
  );
}

/**
 * Hexagon select tile (character-select style). The frame colour shows
 * status; a glowing corner marker shows the current selection.
 */
export function HexTile({
  color = '#22e6ff',
  selected = false,
  dim = false,
  disabled = false,
  onClick,
  onDoubleClick,
  label,
  marker,
  children,
  className = '',
}: {
  color?: string;
  selected?: boolean;
  dim?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  onDoubleClick?: () => void;
  label: string;
  marker?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        play('select');
        onClick?.();
      }}
      onDoubleClick={onDoubleClick}
      aria-pressed={selected}
      aria-label={label}
      className={`group relative block aspect-[0.88] w-full transition-transform duration-200 hover:-translate-y-1 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${className}`}
      style={{ filter: selected ? `drop-shadow(0 0 14px ${color})` : dim ? 'grayscale(0.8) brightness(0.6)' : `drop-shadow(0 0 5px ${color}66)` }}
    >
      <span className="hex absolute inset-0" style={{ background: `linear-gradient(160deg, ${color}, ${color}66 55%, ${color})` }} />
      <span className="hex absolute inset-[3px] bg-gradient-to-b from-[#173a33] via-[#0c221d] to-[#06120f]" />
      <span className="hex absolute inset-[3px] opacity-60" style={{ background: `radial-gradient(circle at 50% 35%, ${color}40, transparent 65%)` }} />
      {/* soil mound under the "character" */}
      <span className="absolute bottom-[16%] left-1/2 h-[10%] w-[58%] -translate-x-1/2 rounded-[50%] bg-[#5a3d22]/70 blur-[1px]" />
      <span className="relative flex h-full w-full items-center justify-center">{children}</span>
      {selected && (
        <span className="absolute -right-1 top-[6%] grid h-6 min-w-6 place-items-center rounded-sm border-2 px-1 font-display text-[10px] leading-none text-white" style={{ borderColor: color, background: `${color}33`, boxShadow: `0 0 10px ${color}` }}>
          {marker ?? ''}
        </span>
      )}
    </button>
  );
}

/** Decorative arcade stick, a nod to the game-console feel. */
export function ArcadeStick({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 90" className={className} aria-hidden>
      <path d="M10,52 L60,30 L110,52 L60,74 Z" fill="#3a2c1f" stroke="#6b5232" strokeWidth="2" />
      <path d="M10,52 L60,74 L60,86 L10,64 Z" fill="#241a12" />
      <path d="M110,52 L60,74 L60,86 L110,64 Z" fill="#2e2218" />
      <path d="M22,52 L60,36 L98,52 L60,68 Z" fill="none" stroke="#22e6ff" strokeOpacity="0.5" strokeWidth="1.5" />
      <rect x="57" y="18" width="6" height="32" rx="3" fill="#94a3b8" />
      <circle cx="60" cy="16" r="11" fill="#ef4444" />
      <circle cx="56" cy="12" r="3.5" fill="#fecaca" opacity="0.8" />
      <ellipse cx="80" cy="54" rx="5" ry="3" fill="#ef4444" />
      <ellipse cx="90" cy="50" rx="5" ry="3" fill="#22c55e" />
      <ellipse cx="88" cy="58" rx="5" ry="3" fill="#ef4444" />
    </svg>
  );
}
