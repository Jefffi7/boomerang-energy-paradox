import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';

const TAG = {
  wattson: { label: 'WATTSON', cls: 'text-cyan-300' },
  reward: { label: 'REWARD', cls: 'text-jungle-gold' },
  system: { label: 'SYSTEM', cls: 'text-lime-300' },
} as const;

/** Game-chat style log of everything that happened this session. */
export function EventLog({ max = 6, className = '' }: { max?: number; className?: string }) {
  const { log, progress } = useGame();
  const box = useRef<HTMLDivElement>(null);
  const items = log.slice(-max);
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' });
  }, [log.length]);
  return (
    <div className={`relative rounded-[28px] border-2 border-white/10 bg-black/40 p-3 shadow-[0_6px_0_rgba(0,0,0,0.25)] backdrop-blur-sm ${className}`}>
      <span className="absolute -top-2 left-8 h-4 w-4 rotate-45 rounded-sm border-l-2 border-t-2 border-white/10 bg-[#0b1c18]" aria-hidden />
      <p className="label mb-2 flex items-center gap-1.5 text-[10px]">
        <MessageSquare size={12} className="text-cyan-300" /> Lab channel
      </p>
      <div ref={box} className="max-h-36 space-y-1 overflow-y-auto pr-1 text-[12px] leading-snug">
        {items.length === 0 && (
          <p className="text-slate-500">
            <span className="font-semibold text-lime-300">[SYSTEM]</span> {progress.player ? `${progress.player.name} entered the lab.` : 'Lab channel online.'}
          </p>
        )}
        <AnimatePresence initial={false}>
          {items.map((e) => (
            <motion.p key={e.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="text-slate-200">
              <span className={`font-semibold ${TAG[e.kind].cls}`}>[{TAG[e.kind].label}]</span> {e.text}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
