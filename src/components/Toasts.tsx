import { AnimatePresence, motion } from 'framer-motion';
import { Award, Info, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';

export function Toasts() {
  const { toasts, dismissToast } = useGame();
  return (
    <div className="pointer-events-none fixed right-3 top-20 z-[70] flex w-[min(92vw,340px)] flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            layout
            initial={{ opacity: 0, x: 60, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60 }}
            onClick={() => dismissToast(t.id)}
            className={`pointer-events-auto flex items-start gap-3 rounded-3xl border px-4 py-3 text-left backdrop-blur-xl ${
              t.kind === 'achievement'
                ? 'border-amber-300/50 bg-amber-500/15 shadow-[0_0_24px_rgba(251,191,36,0.35)]'
                : t.kind === 'points'
                  ? 'border-emerald-400/40 bg-emerald-500/10 shadow-glow-green'
                  : 'border-cyan-glow/40 bg-lab-800/80'
            }`}
          >
            {t.kind === 'achievement' ? (
              <Award className="mt-0.5 shrink-0 text-amber-300" size={20} />
            ) : t.kind === 'points' ? (
              <Sparkles className="mt-0.5 shrink-0 text-emerald-300" size={20} />
            ) : (
              <Info className="mt-0.5 shrink-0 text-cyan-300" size={20} />
            )}
            <div>
              <p className="text-sm font-semibold text-white">{t.title}</p>
              {t.detail && <p className="text-xs text-slate-300">{t.detail}</p>}
            </div>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
