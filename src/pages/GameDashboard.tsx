import { motion } from 'framer-motion';
import { CheckCircle2, FileText, Lock, MessageCircle, MonitorPlay, Play, RotateCcw, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AchievementPanel } from '../components/AchievementPanel';
import { WattsonAssistant } from '../components/WattsonAssistant';
import { Button, HexTile, HudTitle, ICONS, Modal } from '../components/ui';
import { useGame } from '../context/GameContext';
import { EXPERIMENTS, TOTAL_LEVELS } from '../data/experiments';
import { WATTSON, pick } from '../data/wattsonLines';
import { navigate } from '../lib/router';

// Winding jungle path: level 1 at the top, zig-zagging down.
const NODE_X = [26, 72, 30, 72, 48];
const ROW = 150;

export function GameDashboard() {
  const { progress, wattson, say, resetAll } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);
  const player = progress.player!;
  const done = progress.completed.length;
  const allDone = done >= TOTAL_LEVELS;
  const current = EXPERIMENTS.find((e) => !progress.completed.includes(e.id) && e.id <= progress.unlockedLevel)?.id ?? progress.unlockedLevel;
  const stars = progress.stars ?? {};
  const totalStars = Object.values(stars).reduce((a, b) => a + b, 0);
  const cur = EXPERIMENTS.find((e) => e.id === current)!;

  useEffect(() => {
    if (!wattson.message) say(allDone ? WATTSON.dashboardAllDone : done ? WATTSON.dashboardReturning : WATTSON.dashboardNew, allDone ? 'happy' : 'idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const h = ROW * (TOTAL_LEVELS - 1) + 170;
  const pts = NODE_X.map((x, i) => ({ x, y: 70 + i * ROW }));
  const pathD = pts.reduce((d, p, i) => (i === 0 ? `M${p.x} ${p.y}` : `${d} C${pts[i - 1].x} ${pts[i - 1].y + ROW / 2} ${p.x} ${p.y - ROW / 2} ${p.x} ${p.y}`), '');

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <HudTitle title="Level Map" left={`${player.avatar} ${player.name}`} right={`⭐ ${totalStars} / ${TOTAL_LEVELS * 3}`} size="lg" />

      {/* Big obvious next step */}
      <div className="mt-6 flex flex-col items-center gap-2 text-center">
        <p className="text-slate-300">{allDone ? 'You finished every level! Replay any level to collect missing stars.' : `Next up: Level ${cur.id}`}</p>
        {!allDone && (
          <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 1.8 }}>
            <Button size="lg" onClick={() => navigate(`lab/${cur.id}`)} className="min-w-[260px] py-4 text-xl">
              <Play size={22} className="fill-current" /> Play “{cur.title}”
            </Button>
          </motion.div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 [&>*]:min-w-0 lg:grid-cols-[1fr_300px]">
        {/* The map */}
        <div className="relative mx-auto w-full max-w-lg" style={{ height: h }}>
          <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 100 ${h}`} preserveAspectRatio="none" aria-hidden>
            <path d={pathD} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="22" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d={pathD} fill="none" stroke="#c8a76a" strokeOpacity="0.5" strokeWidth="14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d={pathD} fill="none" stroke="#fff3c2" strokeOpacity="0.55" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {EXPERIMENTS.map((e, i) => {
            const unlocked = e.id <= progress.unlockedLevel;
            const completed = progress.completed.includes(e.id);
            const isCur = e.id === current && !allDone;
            const Icon = ICONS[e.original.icon];
            const s = stars[e.id] ?? 0;
            const color = !unlocked ? '#64748b' : completed ? '#4ade80' : e.id === TOTAL_LEVELS ? '#ff9f2e' : '#22e6ff';
            return (
              <div key={e.id} className="absolute w-32 -translate-x-1/2 -translate-y-1/2 sm:w-36" style={{ left: `${pts[i].x}%`, top: pts[i].y }}>
              <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08, type: 'spring' }}
                className="relative flex flex-col items-center"
              >
                {isCur && (
                  <motion.span animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 1.2 }} className="absolute -top-9 z-10 rounded-full bg-jungle-gold px-3 py-1 font-display text-xs text-[#3a2200] shadow-[0_3px_0_rgba(0,0,0,0.35)]">
                    {player.avatar} You are here
                  </motion.span>
                )}
                <div className="w-24 sm:w-28">
                  <HexTile
                    color={color}
                    selected={isCur}
                    dim={!unlocked}
                    label={`Level ${e.id}: ${e.title}${unlocked ? '' : ' (locked)'}`}
                    onClick={() => {
                      if (unlocked) navigate(`lab/${e.id}`);
                      else say('That level is still covered in vines. Finish the earlier ones first!', 'thinking');
                    }}
                  >
                    <span className="flex flex-col items-center">
                      {unlocked ? <Icon size={36} style={{ color }} className="drop-shadow-[0_0_8px_currentColor]" /> : <Lock size={28} className="text-slate-400" />}
                      <span className="font-display text-base text-white/90">{e.id}</span>
                    </span>
                    {completed && <CheckCircle2 size={18} className="absolute left-[10%] top-[18%] text-emerald-300" />}
                  </HexTile>
                </div>
                <div className="mt-1 flex gap-0.5" aria-label={`${s} of 3 stars`}>
                  {[0, 1, 2].map((k) => (
                    <Star key={k} size={16} className={k < s ? 'fill-jungle-gold text-amber-500' : 'text-white/20'} />
                  ))}
                </div>
                <span className={`mt-0.5 rounded-full bg-black/40 px-2.5 py-0.5 text-center text-xs font-semibold ${unlocked ? 'text-white' : 'text-slate-500'}`}>{e.title}</span>
              </motion.div>
              </div>
            );
          })}
        </div>

        {/* Side: buddy, stats, small links */}
        <div className="space-y-5">
          <div>
            <WattsonAssistant message={wattson.message || WATTSON.dashboardNew} mood={wattson.mood} size={64} compact />
            <button onClick={() => say(pick(WATTSON.facts), 'thinking')} className="mt-1 flex items-center gap-1.5 text-sm text-cyan-300 hover:text-cyan-100">
              <MessageCircle size={14} /> Tell me a fun fact
            </button>
          </div>

          <div className="flex justify-center gap-4">
            {[
              { label: 'Stars', value: `${totalStars}`, bg: 'from-[#ffe08a] to-[#f0a22e]', ink: 'text-[#3a2200]', shape: 'blob' },
              { label: 'Points', value: `${progress.points}`, bg: 'from-[#a5f3fc] to-[#22b8cf]', ink: 'text-[#032a33]', shape: 'blob-2' },
              { label: 'Badges', value: `${progress.achievements.length}/6`, bg: 'from-[#d9f99d] to-[#65c23a]', ink: 'text-[#163300]', shape: 'blob' },
            ].map((st, i) => (
              <motion.div
                key={st.label}
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
                className={`${st.shape} ${st.ink} grid h-20 w-20 place-items-center bg-gradient-to-b ${st.bg} text-center shadow-[0_5px_0_rgba(0,0,0,0.3)]`}
              >
                <div>
                  <p className="font-display text-xl leading-none">{st.value}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wide opacity-80">{st.label}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => navigate('results')}>
              <FileText size={14} /> Lab Report
            </Button>
            <Button size="sm" variant="secondary" onClick={() => navigate('demo/1')}>
              <MonitorPlay size={14} /> Judge Demo
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} /> Reset
            </Button>
          </div>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="heading mb-3 text-center text-xl">
          Badges <span className="text-sm text-slate-400">({progress.achievements.length}/6)</span>
        </h2>
        <AchievementPanel unlocked={progress.achievements} />
      </section>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset all progress?">
        <p className="text-sm text-slate-300">
          This permanently deletes your player profile, points, stars, badges and unlocked levels from this device. This cannot be undone. Fittingly.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmReset(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setConfirmReset(false);
              resetAll();
              navigate('');
            }}
          >
            Yes, reset everything
          </Button>
        </div>
      </Modal>
    </div>
  );
}
