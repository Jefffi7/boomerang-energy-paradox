import { ChevronLeft, ChevronRight, Crown, LogOut, MonitorPlay, Timer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../components/ui';
import { useGame } from '../context/GameContext';
import { EXPERIMENTS, TOTAL_LEVELS } from '../data/experiments';
import { navigate } from '../lib/router';
import { ExperimentScreen } from './ExperimentScreen';

/**
 * JUDGE DEMO MODE — a presentation wrapper around the normal lab.
 * All levels unlocked, no points awarded, quick navigation, a large
 * Undo Meter, and the explanation always one click away.
 */
export function JudgeDemoMode({ levelId }: { levelId: number }) {
  const { progress } = useGame();
  const [seconds, setSeconds] = useState(0);
  const id = Math.min(Math.max(levelId, 1), TOTAL_LEVELS);

  useEffect(() => {
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(1, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <div>
      <div className="sticky top-16 z-30 border-b border-violet-400/20 bg-gradient-to-r from-violet-950/80 via-lab-900/90 to-cyan-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6">
          <span className="flex items-center gap-2 rounded-2xl bg-violet-500/20 px-2.5 py-1 text-xs font-bold uppercase tracking-widest text-violet-200">
            <MonitorPlay size={14} /> Judge Demo
          </span>
          <span className="flex items-center gap-1 font-mono text-xs text-slate-400" title="Presentation timer">
            <Timer size={13} /> {mm}:{ss}
          </span>
          <div className="order-last flex w-full gap-1 overflow-x-auto pb-0.5 sm:order-none sm:w-auto sm:flex-1 sm:justify-center">
            {EXPERIMENTS.map((e) => (
              <button
                key={e.id}
                onClick={() => navigate(`demo/${e.id}`)}
                className={`whitespace-nowrap rounded-2xl px-3 py-1.5 text-xs font-medium transition ${
                  e.id === id ? 'bg-cyan-glow text-lab-950 shadow-glow' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {e.id}. {e.title}
              </button>
            ))}
          </div>
          <div className="ml-auto flex gap-1.5">
            <Button size="sm" variant="ghost" disabled={id <= 1} onClick={() => navigate(`demo/${id - 1}`)} aria-label="Previous experiment">
              <ChevronLeft size={16} />
            </Button>
            <Button size="sm" variant="ghost" disabled={id >= TOTAL_LEVELS} onClick={() => navigate(`demo/${id + 1}`)} aria-label="Next experiment">
              <ChevronRight size={16} />
            </Button>
            <Button size="sm" variant="secondary" onClick={() => navigate(`demo/${TOTAL_LEVELS}`)}>
              <Crown size={14} /> FINAL CHALLENGE
            </Button>
            <Button size="sm" variant="ghost" onClick={() => navigate(progress.player ? 'dashboard' : '')}>
              <LogOut size={14} /> Exit
            </Button>
          </div>
        </div>
      </div>
      <ExperimentScreen key={id} levelId={id} mode="demo" />
    </div>
  );
}
