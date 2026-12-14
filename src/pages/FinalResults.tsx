import { motion } from 'framer-motion';
import { Atom, FlaskConical, LayoutDashboard, RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AchievementPanel } from '../components/AchievementPanel';
import { WattsonAssistant } from '../components/WattsonAssistant';
import { Button, HudTitle, Modal, Panel } from '../components/ui';
import { useGame } from '../context/GameContext';
import { EXPERIMENTS, TOTAL_LEVELS } from '../data/experiments';
import { navigate } from '../lib/router';

export function FinalResults() {
  const { progress, newRun, say } = useGame();
  const [confirm, setConfirm] = useState(false);
  const player = progress.player!;
  const records = EXPERIMENTS.map((e) => ({ e, r: progress.results[e.id] })).filter((x) => x.r && progress.completed.includes(x.e.id));
  const effs = records.map((x) => x.r!.efficiency);
  const avg = effs.length ? Math.round((effs.reduce((a, b) => a + b, 0) / effs.length) * 10) / 10 : 0;
  const best = effs.length ? Math.max(...effs) : 0;
  const bestExp = records.find((x) => x.r!.efficiency === best)?.e;
  const quizTotals = Object.values(progress.quiz).reduce((a, q) => ({ c: a.c + q.firstTryCorrect, t: a.t + q.total }), { c: 0, t: 0 });
  const complete = progress.completed.length >= TOTAL_LEVELS;

  const chart = EXPERIMENTS.map((e) => {
    const r = progress.results[e.id];
    return { name: `L${e.id}`, Recovered: r?.recoveredJ ?? 0, Transferred: r ? Math.round((r.totalInputJ - r.recoveredJ) * 10) / 10 : 0 };
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
        <p className="label mb-2 text-cyan-300">{complete ? 'Mission complete' : 'Report in progress'}</p>
        <HudTitle title="Energy Lab Report" left="Mission" right={complete ? "Complete" : "In progress"} size="lg" />
        <p className="mt-3 text-slate-400">
          Filed by <span className="text-white">{player.avatar} {player.name}</span>
        </p>
      </motion.div>

      {!complete && (
        <Panel className="mb-6 border-amber-400/30 p-4 text-center text-sm text-amber-100">
          You have completed {progress.completed.length} of {TOTAL_LEVELS} experiments. Finish them all for the full report — figures below reflect completed experiments.
        </Panel>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { l: 'Total Recovery Points', v: progress.points, c: 'text-emerald-300' },
          { l: 'Experiments completed', v: `${progress.completed.length}/${TOTAL_LEVELS}`, c: 'text-cyan-200' },
          { l: 'Average recovery', v: `${avg}%`, c: 'text-sky-300' },
          { l: 'Highest recovery', v: `${best}%`, c: 'text-amber-300', sub: bestExp?.title },
          { l: 'Quiz (first-try correct)', v: `${quizTotals.c}/${quizTotals.t}`, c: 'text-violet-300' },
          { l: 'Achievements', v: `${progress.achievements.length}/6`, c: 'text-amber-200' },
          { l: 'Best score (all runs)', v: progress.bestScore, c: 'text-emerald-200' },
          { l: 'Energy destroyed', v: '0 J', c: 'text-cyan-100', sub: 'Always. Conservation holds.' },
        ].map((s, i) => (
          <motion.div key={s.l} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
            <Panel className="h-full p-4">
              <p className="label text-[10px]">{s.l}</p>
              <p className={`mt-1 font-display text-2xl font-bold ${s.c}`}>{s.v}</p>
              {s.sub && <p className="mt-0.5 text-[11px] text-slate-500">{s.sub}</p>}
            </Panel>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 [&>*]:min-w-0 lg:grid-cols-[1.3fr_1fr]">
        <Panel className="p-5">
          <p className="label mb-3">Where every joule went (per 100 J input)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} unit=" J" />
                <Tooltip contentStyle={{ background: '#0a1026', border: '1px solid rgba(34,230,255,0.3)', borderRadius: 12, fontSize: 12 }} cursor={{ fill: 'rgba(34,230,255,0.06)' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Recovered" stackId="a" fill="#4ade80" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Transferred" stackId="a" fill="#ff7a3d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] italic text-slate-500">Each bar adds up to the full input: energy was transferred, never destroyed. Illustrative simulation values.</p>
        </Panel>

        <Panel strong className="flex flex-col p-5">
          <p className="label mb-3 flex items-center gap-2 text-emerald-300">
            <Atom size={14} /> Final scientific discovery
          </p>
          <p className="text-lg font-semibold leading-snug text-white">Energy is conserved — but perfect reversibility is not guaranteed.</p>
          <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
            <li>• Every experiment accounted for 100% of its input energy.</li>
            <li>• Every real conversion transferred some energy to the surroundings.</li>
            <li>• Spread-out thermal energy is the hardest to turn back into work (Second Law).</li>
            <li>• Even ideal engines are limited by 1 − T_cold / T_hot.</li>
          </ul>
          <div className="mt-auto pt-4">
            <WattsonAssistant
              message="You entered the laboratory trying to boomerang energy back. You leave understanding something much bigger: energy is conserved, but perfect reversibility is not guaranteed."
              mood="happy"
              size={60}
              compact
            />
          </div>
        </Panel>
      </div>

      <section className="mt-6">
        <h2 className="heading mb-3 text-lg">Achievements earned</h2>
        <AchievementPanel unlocked={progress.achievements} />
      </section>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button size="lg" onClick={() => setConfirm(true)}>
          <RotateCcw size={18} /> PLAY AGAIN
        </Button>
        <Button size="lg" variant="secondary" onClick={() => navigate('lab/1')}>
          <Search size={18} /> REVIEW EXPERIMENTS
        </Button>
        <Button size="lg" variant="secondary" onClick={() => navigate('dashboard')}>
          <LayoutDashboard size={18} /> RETURN TO DASHBOARD
        </Button>
      </div>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Play again?">
        <p className="text-sm text-slate-300">
          A new run starts from Experiment 1 with 0 Recovery Points. Your <b className="text-white">best score ({progress.bestScore} RP)</b>, profile and achievements are kept. (To erase everything, use Reset on the dashboard.)
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirm(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              setConfirm(false);
              newRun();
              say('Fresh run! The lab is reset — but I remember how brilliant you were.', 'happy');
              navigate('lab/1');
            }}
          >
            <FlaskConical size={16} /> Start new run
          </Button>
        </div>
      </Modal>
    </div>
  );
}
