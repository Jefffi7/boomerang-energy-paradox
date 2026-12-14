import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, FileText, FlaskConical, Lock, MessageCircle, MonitorPlay, RotateCcw, Scroll, Star, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AchievementPanel } from '../components/AchievementPanel';
import { EventLog } from '../components/EventLog';
import { WattsonAssistant } from '../components/WattsonAssistant';
import { ArcadeStick, Button, EnergyBadge, HexTile, HudTitle, ICONS, Modal, Panel } from '../components/ui';
import { useGame } from '../context/GameContext';
import { EXPERIMENTS, TOTAL_LEVELS } from '../data/experiments';
import { WATTSON, pick } from '../data/wattsonLines';
import { navigate } from '../lib/router';
import type { Experiment } from '../types';

const DIFF_COLOR: Record<string, string> = {
  Easy: 'text-emerald-300 bg-emerald-500/15',
  Medium: 'text-cyan-300 bg-cyan-500/15',
  'Medium-Hard': 'text-amber-300 bg-amber-500/15',
  Hard: 'text-orange-300 bg-orange-500/15',
  Extreme: 'text-red-300 bg-red-500/15',
};

/** Frame colour of an experiment tile: green done, orange boss level, cyan open, grey locked. */
const tileColor = (e: Experiment, done: boolean, unlocked: boolean) => (!unlocked ? '#475569' : done ? '#4ade80' : e.id === 5 ? '#ff9f2e' : '#22e6ff');

export function GameDashboard() {
  const { progress, wattson, say, resetAll } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);
  const player = progress.player!;
  const done = progress.completed.length;
  const allDone = done >= TOTAL_LEVELS;
  const nextLevel = EXPERIMENTS.find((e) => !progress.completed.includes(e.id) && e.id <= progress.unlockedLevel)?.id ?? progress.unlockedLevel;
  const currentLevel = allDone ? TOTAL_LEVELS : nextLevel;
  const [selected, setSelected] = useState(allDone ? 1 : nextLevel);
  const sel = EXPERIMENTS.find((e) => e.id === selected)!;
  const selUnlocked = sel.id <= progress.unlockedLevel;
  const selDone = progress.completed.includes(sel.id);

  useEffect(() => {
    if (!wattson.message) {
      say(allDone ? WATTSON.dashboardAllDone : progress.lastWattson || (done ? WATTSON.dashboardReturning : WATTSON.dashboardNew), allDone ? 'happy' : 'idle');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chartData = EXPERIMENTS.map((e) => ({ name: `L${e.id}`, title: e.title, eff: progress.results[e.id]?.efficiency ?? 0 }));
  const SelIcon = ICONS[sel.original.icon];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <HudTitle title="Experiment Select" left={`${player.avatar} ${player.name}`} right={`Level ${currentLevel} / ${TOTAL_LEVELS}`} size="lg" />
      <p className="mb-6 mt-2 text-center text-sm text-slate-300">Pick an experiment, then press CONFIRM. Each one is a conversion for your boomerang to bring back.</p>

      {/* Character-select style row of hexagon experiments */}
      <div className="mx-auto grid max-w-4xl grid-cols-3 gap-3 sm:grid-cols-5 sm:gap-5">
        {EXPERIMENTS.map((e, i) => {
          const completed = progress.completed.includes(e.id);
          const unlocked = e.id <= progress.unlockedLevel;
          const Icon = ICONS[e.original.icon];
          const color = tileColor(e, completed, unlocked);
          return (
            <motion.div key={e.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="flex flex-col items-center gap-2">
              <HexTile
                color={color}
                selected={selected === e.id}
                dim={!unlocked}
                marker={selected === e.id ? 'P1' : undefined}
                label={`Level ${e.id}: ${e.title}${unlocked ? '' : ' (locked)'}`}
                onClick={() => {
                  setSelected(e.id);
                  say(unlocked ? `Level ${e.id}, ${e.title}: ${e.tagline}` : 'That experiment is still sealed by vines. Complete the earlier ones first!', unlocked ? 'idle' : 'thinking');
                }}
                onDoubleClick={() => unlocked && navigate(`lab/${e.id}`)}
              >
                <span className="flex flex-col items-center">
                  {unlocked ? <Icon size={52} style={{ color }} className="drop-shadow-[0_0_10px_currentColor]" /> : <Lock size={34} className="text-slate-400" />}
                  <span className="mt-1 font-display text-lg text-white/90">{e.id}</span>
                </span>
                {completed && <CheckCircle2 size={18} className="absolute left-[12%] top-[20%] text-emerald-300" />}
              </HexTile>
              <div className={`nameplate w-full truncate ${selected === e.id ? 'border-cyan-glow/70 text-cyan-100' : ''}`}>{e.title}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Selected experiment details + controls */}
      <AnimatePresence mode="wait">
        <motion.div key={sel.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6">
          <Panel strong className="p-5">
            <div className="grid items-center gap-5 md:grid-cols-[auto_1fr_auto]">
              <span className="hidden h-20 w-20 place-items-center rounded-2xl border border-white/10 bg-black/30 md:grid">
                {selUnlocked ? <SelIcon size={40} className="text-cyan-200" /> : <Lock size={32} className="text-slate-500" />}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-slate-400">LEVEL {sel.id}</span>
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${DIFF_COLOR[sel.difficulty]}`}>{sel.difficulty}</span>
                  {selDone && (
                    <span className="flex items-center gap-1 text-xs text-emerald-300">
                      <CheckCircle2 size={13} /> Completed
                    </span>
                  )}
                </div>
                <h2 className="mt-1 font-display text-2xl tracking-wide text-white">{sel.title}</h2>
                <p className="mt-1 text-sm text-slate-300">{selUnlocked ? sel.mission : 'Locked. Complete the previous experiment to clear the vines.'}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-400">It happened:</span>
                  <EnergyBadge form={sel.original.from} /> <span className="text-slate-500">→</span> <EnergyBadge form={sel.original.to} />
                  <span className="ml-1 text-xs text-slate-400">· Reward</span>
                  <span className="font-display text-sm text-jungle-gold">+{sel.reward} RP</span>
                  {progress.results[sel.id] && <span className="font-mono text-xs text-slate-400">· best return {progress.results[sel.id].efficiency}%</span>}
                </div>
              </div>
              <div className="flex items-center justify-center gap-3">
                <Button size="lg" disabled={!selUnlocked} onClick={() => navigate(`lab/${sel.id}`)}>
                  <FlaskConical size={18} /> {selDone ? 'Replay' : 'Confirm'}
                </Button>
                <ArcadeStick className="hidden h-16 w-20 sm:block" />
                <Button size="lg" variant="secondary" onClick={() => navigate('')}>
                  <ArrowLeft size={18} /> Back
                </Button>
              </div>
            </div>
          </Panel>
        </motion.div>
      </AnimatePresence>

      {/* Stats as floating bubbles: no boxes */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-5 sm:gap-8">
        {[
          { label: 'Points', value: `${progress.points}`, icon: <Star size={18} className="fill-[#3a2200] text-[#3a2200]" />, bg: 'from-[#ffe08a] to-[#f0a22e]', ink: 'text-[#3a2200]', tilt: '-rotate-3', shape: 'blob' },
          { label: 'Best', value: `${progress.bestScore}`, icon: <Trophy size={18} />, bg: 'from-[#ffb3d1] to-[#e8559a]', ink: 'text-[#3d0620]', tilt: 'rotate-2', shape: 'blob-2' },
          { label: 'Explored', value: `${Math.round((done / TOTAL_LEVELS) * 100)}%`, icon: <FlaskConical size={18} />, bg: 'from-[#a5f3fc] to-[#22b8cf]', ink: 'text-[#032a33]', tilt: '-rotate-2', shape: 'blob' },
          { label: 'Badges', value: `${progress.achievements.length}/6`, icon: <CheckCircle2 size={18} />, bg: 'from-[#d9f99d] to-[#65c23a]', ink: 'text-[#163300]', tilt: 'rotate-3', shape: 'blob-2' },
        ].map((st, i) => (
          <motion.div
            key={st.label}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
            className={`${st.shape} ${st.tilt} ${st.ink} grid h-24 w-24 place-items-center bg-gradient-to-b ${st.bg} text-center shadow-[0_6px_0_rgba(0,0,0,0.3)] sm:h-28 sm:w-28`}
          >
            <div className="flex flex-col items-center">
              {st.icon}
              <span className="font-display text-xl leading-none sm:text-2xl">{st.value}</span>
              <span className="text-[11px] font-semibold uppercase tracking-wide opacity-80">{st.label}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 [&>*]:min-w-0 lg:grid-cols-3">
        {/* Quest tracker */}
        <Panel className="p-4">
          <p className="label mb-3 flex items-center gap-1.5 text-jungle-gold">
            <Scroll size={13} /> Quest log
          </p>
          <ul>
            {EXPERIMENTS.map((e) => {
              const d = progress.completed.includes(e.id);
              const open = e.id <= progress.unlockedLevel;
              return (
                <li key={e.id} className="relative flex gap-3 pb-3 pl-1 last:pb-0">
                  <span className={`relative z-10 mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full font-display text-sm ${d ? 'bg-emerald-400 text-[#05301a]' : e.id === currentLevel && !allDone ? 'bg-jungle-gold text-[#3a2200] ring-4 ring-jungle-gold/25' : open ? 'bg-cyan-300 text-[#032a33]' : 'bg-slate-600 text-slate-300'}`}>
                    {d ? '✓' : e.id}
                  </span>
                  {e.id < TOTAL_LEVELS && <span className="absolute left-[17px] top-7 h-[calc(100%-1.5rem)] border-l-2 border-dotted border-white/20" aria-hidden />}
                  <div className="min-w-0">
                    <span className={`block truncate text-sm font-semibold ${d ? 'text-emerald-300' : open ? 'text-white' : 'text-slate-500'}`}>{e.title}</span>
                    <p className="text-[11px] text-jungle-gold/80">
                      bring {e.original.to} back as {e.target}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="space-y-4">
          <Panel strong className="p-4">
            <WattsonAssistant message={wattson.message || WATTSON.dashboardNew} mood={wattson.mood} size={72} compact />
            <button onClick={() => say(pick(WATTSON.facts), 'thinking')} className="mt-1 flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-100">
              <MessageCircle size={13} /> Ask WATTSON for a science fact
            </button>
          </Panel>
          <EventLog />
        </div>

        <div className="space-y-4">
          <Panel className="p-4">
            <p className="label mb-3">How much came back each time</p>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(34,230,255,0.06)' }}
                    contentStyle={{ background: '#0a231e', border: '1px solid rgba(34,230,255,0.3)', borderRadius: 12, fontSize: 12 }}
                    formatter={(v: number) => [`${v}%`, 'Came back']}
                    labelFormatter={(_, p) => p?.[0]?.payload?.title ?? ''}
                  />
                  <Bar dataKey="eff" radius={[6, 6, 0, 0]}>
                    {chartData.map((d) => (
                      <Cell key={d.name} fill={d.eff >= 80 ? '#4ade80' : d.eff >= 40 ? '#22e6ff' : '#fbbf24'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            {done === 0 && <p className="text-center text-xs text-slate-500">Complete experiments to fill this chart.</p>}
          </Panel>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => navigate('results')}>
              <FileText size={16} /> Report
            </Button>
            <Button variant="secondary" className="flex-1" onClick={() => navigate('demo/1')}>
              <MonitorPlay size={16} /> Demo
            </Button>
            <Button variant="danger" onClick={() => setConfirmReset(true)} aria-label="Reset progress">
              <RotateCcw size={16} />
            </Button>
          </div>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="heading mb-3 text-xl">
          Achievements <span className="font-mono text-sm text-slate-400">({progress.achievements.length}/6)</span>
        </h2>
        <AchievementPanel unlocked={progress.achievements} />
      </section>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset all progress?">
        <p className="text-sm text-slate-300">
          This permanently deletes your player profile, Recovery Points, best score, achievements and unlocked levels from this device. This cannot be undone. Fittingly.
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
