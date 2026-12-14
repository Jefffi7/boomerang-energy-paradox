import { Battery, Crown, Flame, Lock, RotateCcw, Search, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import type { Achievement } from '../types';

const ICON: Record<Achievement['icon'], typeof Sparkles> = {
  sparkles: Sparkles,
  rotate: RotateCcw,
  search: Search,
  flame: Flame,
  battery: Battery,
  crown: Crown,
};

export function AchievementPanel({ unlocked, compact = false }: { unlocked: string[]; compact?: boolean }) {
  return (
    <div className={`grid gap-2.5 ${compact ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
      {ACHIEVEMENTS.map((a) => {
        const got = unlocked.includes(a.id);
        const Icon = got ? ICON[a.icon] : Lock;
        return (
          <div
            key={a.id}
            className={`flex items-center gap-3 rounded-3xl border p-3 transition ${
              got ? 'border-amber-300/40 bg-gradient-to-br from-amber-400/10 to-orange-500/5 shadow-[0_0_20px_-6px_rgba(251,191,36,0.5)]' : 'border-white/5 bg-white/[0.02] opacity-60'
            }`}
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-3xl ${got ? 'bg-amber-400/20 text-amber-300' : 'bg-white/5 text-slate-500'}`}>
              <Icon size={20} />
            </span>
            <div className="min-w-0">
              <p className={`truncate text-sm font-semibold ${got ? 'text-amber-100' : 'text-slate-400'}`}>{a.title}</p>
              {!compact && <p className="text-xs text-slate-400">{a.description}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
