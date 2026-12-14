import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, FlaskConical, HelpCircle, LayoutDashboard, Menu, MonitorPlay, Star, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { EXPERIMENTS, TOTAL_LEVELS } from '../data/experiments';
import { navigate, type Route } from '../lib/router';
import { Boomerang } from './ui';

const LINKS = [
  { to: 'dashboard', label: 'Play', icon: LayoutDashboard, match: ['dashboard', 'lab', 'science'] },
  { to: 'how', label: 'How to Play', icon: HelpCircle, match: ['how'] },
  { to: 'archive', label: 'Archive', icon: BookOpen, match: ['archive'] },
  { to: 'results', label: 'Report', icon: Trophy, match: ['results'] },
  { to: 'demo/1', label: 'Judge Demo', icon: MonitorPlay, match: ['demo'] },
];

/** Tiny map of the 5 experiments: where you are in the lab. */
function MiniMap({ current, completed }: { current: number; completed: number[] }) {
  const pts = [
    [14, 44],
    [38, 26],
    [64, 40],
    [88, 20],
    [112, 34],
  ];
  const pct = Math.round((completed.length / TOTAL_LEVELS) * 100);
  return (
    <button
      onClick={() => navigate('dashboard')}
      className="hidden overflow-hidden rounded-2xl border-2 border-[#6b5232] bg-[#3a4a2a] shadow-[0_4px_0_rgba(0,0,0,0.4)] lg:block"
      aria-label={`Lab map: ${pct}% explored`}
      title="Lab map"
    >
      <svg width="126" height="52" viewBox="0 0 126 56" className="block">
        <rect width="126" height="56" fill="#46582f" />
        <path d="M0,10 C30,0 50,20 80,8 C100,0 115,10 126,4 V0 H0Z" fill="#2f4a23" />
        <path d="M0,56 C25,46 45,54 70,48 C95,42 110,52 126,46 V56Z" fill="#2f4a23" />
        <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#d6c08a" strokeWidth="2" strokeDasharray="3 3" />
        {pts.map(([x, y], i) => {
          const id = i + 1;
          const done = completed.includes(id);
          const here = id === current;
          return (
            <g key={id}>
              {here && (
                <circle cx={x} cy={y} r="7" fill="none" stroke="#22e6ff">
                  <animate attributeName="r" values="5;9;5" dur="1.6s" repeatCount="indefinite" />
                </circle>
              )}
              <circle cx={x} cy={y} r="4.5" fill={done ? '#4ade80' : here ? '#22e6ff' : '#64748b'} stroke="#0b1512" strokeWidth="1.5" />
            </g>
          );
        })}
      </svg>
      <div className="flex items-center justify-between bg-black/55 px-1.5 py-0.5 text-[10px]">
        <span className="font-display tracking-wide text-slate-100">Energy Lab</span>
        <span className="font-mono text-lime-300">{pct}%</span>
      </div>
    </button>
  );
}

export function Navbar({ route }: { route: Route }) {
  const { progress, sound, toggleSound } = useGame();
  const [open, setOpen] = useState(false);
  const go = (to: string) => {
    setOpen(false);
    if ((to === 'dashboard' || to === 'results') && !progress.player) navigate('setup');
    else navigate(to);
  };
  const done = progress.completed.length;
  const current = EXPERIMENTS.find((e) => !progress.completed.includes(e.id) && e.id <= progress.unlockedLevel)?.id ?? progress.unlockedLevel;
  const pct = Math.round((done / TOTAL_LEVELS) * 100);

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-glow/20 bg-gradient-to-b from-[#06201a]/95 to-[#04140f]/85 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.8)] backdrop-blur-xl">
      <nav className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {/* Portrait with level badge, like an RPG HUD */}
          {progress.player ? (
            <button onClick={() => go('dashboard')} className="group flex min-w-0 items-center gap-2.5" aria-label="Open the lab">
              <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-jungle-gold bg-gradient-to-b from-[#ffe9a8] to-[#c98a2b] text-2xl shadow-[0_0_14px_rgba(255,204,77,0.45)]">
                <span className="grid h-[40px] w-[40px] place-items-center rounded-full bg-lab-800">{progress.player.avatar}</span>
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full border border-jungle-gold bg-lab-950 px-1.5 font-display text-[10px] leading-4 text-jungle-gold">Lv.{current}</span>
              </span>
              <span className="hidden min-w-0 flex-col sm:flex">
                <span className="flex items-center gap-1.5">
                  <Star size={14} className="fill-jungle-gold text-jungle-gold" />
                  <span className="font-display text-lg leading-none text-white">{progress.points.toLocaleString()}</span>
                  <span className="text-[10px] text-slate-400">RP</span>
                </span>
                <span className="mt-1 flex items-center gap-1.5">
                  <span className="h-2 w-24 overflow-hidden rounded-full bg-black/60 ring-1 ring-white/10">
                    <motion.span className="block h-full bg-gradient-to-r from-lime-300 to-emerald-500" initial={{ width: 0 }} animate={{ width: `${pct}%` }} />
                  </span>
                  <span className="font-mono text-[10px] text-slate-300">{pct}%</span>
                </span>
              </span>
            </button>
          ) : null}
          <button onClick={() => navigate('')} className="group flex items-center gap-2" aria-label="BOOMERANG home page">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-b from-[#2a6b5c] to-[#0d2622] shadow-[0_3px_0_rgba(0,0,0,0.4)] ring-2 ring-[#7ee8c7]/40">
              <Boomerang size={28} className="transition-transform duration-700 group-hover:-rotate-[360deg]" />
            </span>
            <span className={`text-gold font-display text-2xl tracking-[0.06em] ${progress.player ? 'hidden md:inline' : ''}`}>BOOMERANG</span>
          </button>
        </div>

        {/* Tab buttons */}
        <div className="hidden items-center gap-1 rounded-3xl border border-white/10 bg-black/30 p-1 md:flex">
          {LINKS.map((l) => {
            const active = l.match.includes(route.name);
            return (
              <button
                key={l.to}
                onClick={() => go(l.to)}
                className={`relative flex items-center gap-1.5 rounded-2xl px-3 py-1.5 font-display text-sm tracking-wide transition-colors ${active ? 'text-[#2a1600]' : 'text-slate-300 hover:text-white'}`}
              >
                {active && <motion.span layoutId="nav-tab" className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#ffe08a] to-[#f0a22e] shadow-[0_2px_0_#8a4b0a]" />}
                <l.icon size={15} className="relative" />
                <span className="relative">{l.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {progress.player && <MiniMap current={current} completed={progress.completed} />}
          <button
            onClick={toggleSound}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/40 text-slate-300 hover:text-white"
            aria-label={sound ? 'Mute sound effects' : 'Enable sound effects'}
            title={sound ? 'Sound on' : 'Sound off'}
          >
            {sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <button className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/40 text-slate-200 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-white/5 md:hidden">
            <div className="flex flex-col p-3">
              <button onClick={() => go(progress.player ? 'dashboard' : 'setup')} className="flex items-center gap-2 rounded-2xl px-3 py-3 text-left font-display tracking-wide text-slate-100 hover:bg-white/5">
                <FlaskConical size={16} /> Play
              </button>
              {LINKS.map((l) => (
                <button key={l.to} onClick={() => go(l.to)} className="flex items-center gap-2 rounded-2xl px-3 py-3 text-left font-display tracking-wide text-slate-100 hover:bg-white/5">
                  <l.icon size={16} /> {l.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
