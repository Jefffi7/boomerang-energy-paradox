import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronRight, FileText, Lightbulb, Lock, Play, RotateCcw, Thermometer, Trophy, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChainBuilder, DeviceSelector } from '../components/DeviceSelector';
import { EnergyFlowDiagram } from '../components/EnergyFlowDiagram';
import { GlossaryText } from '../components/Glossary';
import { KnowledgeQuiz } from '../components/KnowledgeQuiz';
import { PredictionPanel } from '../components/PredictionPanel';
import { RewindTimeline } from '../components/RewindTimeline';
import { UndoBreakdown } from '../components/UndoBreakdown';
import { UndoCore } from '../components/UndoCore';
import { UndoMeter } from '../components/UndoMeter';
import { WattsonAssistant } from '../components/WattsonAssistant';
import { Button, EnergyBadge, HudTitle, ICONS, Panel, SimNote, fmtJ } from '../components/ui';
import { EventLog } from '../components/EventLog';
import { useGame } from '../context/GameContext';
import { DEFAULT_CTX, DEVICES, carnotLimit } from '../data/devices';
import { ENERGY } from '../data/energyForms';
import { TOTAL_LEVELS, getExperiment } from '../data/experiments';
import { WATTSON, pick } from '../data/wattsonLines';
import { isPerfectUndo, resultEquation, runExperiment } from '../lib/energyEngine';
import { navigate } from '../lib/router';
import { play } from '../lib/sound';
import type { Experiment, ExperimentResult } from '../types';

type Phase = 'brief' | 'lab' | 'analysis' | 'quiz' | 'complete';

interface Props {
  levelId: number;
  mode?: 'game' | 'demo';
}

/**
 * The conversion that already happened. In the briefing it is interactive:
 * the player makes it happen first, THEN tries to undo it.
 */
export function OriginalConversion({ exp, interactive = false, onPlayed }: { exp: Experiment; interactive?: boolean; onPlayed?: () => void }) {
  const Icon = ICONS[exp.original.icon];
  const from = ENERGY[exp.original.from];
  const to = ENERGY[exp.original.to];
  const [state, setState] = useState<'idle' | 'playing' | 'done'>(interactive ? 'idle' : 'done');
  const animating = !interactive || state === 'playing';

  const start = () => {
    setState('playing');
    play('run');
    window.setTimeout(() => {
      setState('done');
      onPlayed?.();
    }, 2400);
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-lab-950/50 p-4">
      <p className="label mb-3">{interactive ? 'Step 1 · Make it happen' : 'Original conversion (already happened)'}</p>
      <div className="flex items-center justify-between gap-2">
        <EnergyBadge form={exp.original.from} size="md" />
        <div className="relative mx-1 h-10 flex-1">
          <div className="absolute inset-x-0 top-1/2 h-px" style={{ backgroundImage: `linear-gradient(90deg, ${from.color}, ${to.color})` }} />
          {animating &&
            [0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full"
                style={{ background: from.color, boxShadow: `0 0 8px ${from.color}` }}
                animate={{ left: ['0%', '100%'], backgroundColor: [from.color, to.color] }}
                transition={{ duration: interactive ? 1.2 : 2, repeat: interactive ? 1 : Infinity, delay: i * (interactive ? 0.3 : 0.66), ease: 'linear' }}
              />
            ))}
          <motion.span
            animate={state === 'playing' ? { scale: [1, 1.15, 1] } : {}}
            transition={{ repeat: Infinity, duration: 0.6 }}
            className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-3xl border border-white/15 bg-lab-800"
          >
            <Icon size={20} className={state === 'playing' ? 'text-cyan-200' : 'text-slate-200'} />
          </motion.span>
        </div>
        <EnergyBadge form={exp.original.to} size="md" />
      </div>
      <p className="mt-3 text-center text-xs text-slate-400">via {exp.original.device}</p>
      {interactive && (
        <div className="mt-3 text-center">
          {state === 'idle' && (
            <Button size="sm" variant="secondary" onClick={start}>
              <Play size={14} /> Make it happen
            </Button>
          )}
          {state === 'playing' && <p className="font-mono text-xs text-cyan-200">Converting {from.short.toLowerCase()} → {to.short.toLowerCase()}…</p>}
          {state === 'done' && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-slate-200">
              Done. It happened. <b className="text-cyan-200">Now… can your boomerang bring it back?</b>
            </motion.p>
          )}
        </div>
      )}
    </div>
  );
}

export function ExperimentScreen({ levelId, mode = 'game' }: Props) {
  const exp = getExperiment(levelId)!;
  const { progress, say, wattson, award, recordAttempt, recordResult, recordQuiz, completeLevel, unlockAchievement } = useGame();
  const demo = mode === 'demo';
  const chainMode = exp.mode === 'chain';

  const [phase, setPhase] = useState<Phase>(demo ? 'lab' : 'brief');
  const [played, setPlayed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [chain, setChain] = useState<string[]>([]);
  const [coldK, setColdK] = useState(DEFAULT_CTX.coldK);
  const [result, setResult] = useState<ExperimentResult | null>(null);
  const [running, setRunning] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [history, setHistory] = useState<{ label: string; eff: number; ok: boolean }[]>([]);
  const [configsTried, setConfigsTried] = useState<string[]>([]);
  const [hadWrong, setHadWrong] = useState(false);
  const [showExplain, setShowExplain] = useState(demo);
  const [naive, setNaive] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [prediction, setPrediction] = useState<number | null>(null);
  const [lastPrediction, setLastPrediction] = useState<number | null>(null);

  const ctx = useMemo(() => ({ hotK: DEFAULT_CTX.hotK, coldK }), [coldK]);
  const deviceIds = chainMode ? chain : selected ? [selected] : [];
  const locked = !demo && levelId > progress.unlockedLevel;
  const success = !!result && !chainMode && result.deviceIds[0] === exp.correctDeviceId;

  useEffect(() => {
    say(demo ? `${WATTSON.demo} Level ${exp.id}: ${exp.mission}` : exp.wattson.intro, 'idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId, demo]);

  useEffect(() => {
    if (phase === 'lab' && !demo) say(WATTSON.undoHint, 'happy');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Choosing a tool clears the "naive undo" state.
  useEffect(() => {
    if (deviceIds.length) setNaive(false);
  }, [deviceIds.length]);

  /** UNDO pressed with no tool: time does not simply run backwards. */
  const naiveUndo = () => {
    setNaive(true);
    setResult(null);
    setShakeKey((k) => k + 1);
    play('fail');
    say(pick(WATTSON.naiveUndo), 'shocked');
  };

  /** UNDO pressed with a tool: run the reverse conversion through the energy engine. */
  const fire = () => {
    if (running) return;
    if (!deviceIds.length) {
      naiveUndo();
      return;
    }
    const pred = prediction;
    const ids = [...deviceIds];
    const usedSelected = selected;
    setLastPrediction(pred);
    setRunning(true);
    setResult(null);
    play('run');
    say(chainMode && !history.length ? WATTSON.perfectUndoAttempt : pick(WATTSON.running), chainMode && !history.length ? 'shocked' : 'thinking');
    if (!demo) recordAttempt(exp.id);

    window.setTimeout(() => {
      const r = runExperiment(exp.input, ids, exp.target, ctx);
      setResult(r);
      setRunning(false);
      setRunKey((k) => k + 1);
      const label = ids.map((id) => DEVICES[id].name.replace('Electric ', '').replace('Rechargeable ', '')).join(' → ');
      const predictedWell = pred !== null && Math.abs(pred - r.recoveredJ) <= 10;

      if (chainMode) {
        const key = `${ids.join('>')}@${coldK}`;
        setConfigsTried((c) => (c.includes(key) ? c : [...c, key]));
        setHistory((h) => [...h.slice(-7), { label, eff: r.efficiency, ok: false }]);
        setShakeKey((k) => k + 1);
        if (!demo) {
          recordResult(exp.id, { efficiency: r.efficiency, recoveredJ: r.recoveredJ, transferredJ: r.transferredJ, totalInputJ: r.totalInputJ, deviceIds: ids });
          if (predictedWell) award(`L${exp.id}:predict`, 50, 'Accurate prediction');
        }
        play('fail');
        const incompatible = r.stages.find((s) => s.incompatible);
        say(
          incompatible
            ? `${incompatible.incompatible} Energy is still sitting there, unchanged.`
            : r.recoveredJ > 0
              ? `${fmtJ(r.recoveredJ)} of motion recovered, but ${fmtJ(r.transferredJ)} spread into the surroundings. PERFECT RETURN: NOT ACHIEVED.`
              : `Zero mechanical energy recovered, and ${fmtJ(r.transferredJ)} now warms the surroundings. The universe looks unimpressed.`,
          'sad',
        );
        return;
      }

      const ok = usedSelected === exp.correctDeviceId;
      setHistory((h) => [...h.slice(-7), { label, eff: r.efficiency, ok }]);
      if (ok) {
        play('success');
        say(exp.wattson.success, 'happy');
        if (!demo) {
          recordResult(exp.id, { efficiency: r.efficiency, recoveredJ: r.recoveredJ, transferredJ: r.transferredJ, totalInputJ: r.totalInputJ, deviceIds: ids });
          award(`L${exp.id}:device`, hadWrong ? 25 : 50, hadWrong ? 'Found the right comeback tool' : 'Right comeback tool on the first try!');
          if (predictedWell) award(`L${exp.id}:predict`, 50, 'Accurate prediction');
        }
      } else {
        play('fail');
        setShakeKey((k) => k + 1);
        setHadWrong(true);
        say(exp.wattson.wrong[usedSelected!] ?? pick(WATTSON.incorrect), 'sad');
      }
    }, 1500);
  };

  const resetExperiment = () => {
    setSelected(null);
    setChain([]);
    setResult(null);
    setNaive(false);
    setPrediction(null);
    setLastPrediction(null);
    setColdK(DEFAULT_CTX.coldK);
    setRunKey((k) => k + 1);
    say(exp.wattson.intro, 'idle');
  };

  const quickRun = () => {
    if (chainMode) setChain(['heatEngine']);
    else setSelected(exp.correctDeviceId!);
  };

  const canConclude = chainMode && configsTried.length >= 2;
  const toolCaption = deviceIds.length ? `Tool: ${deviceIds.map((id) => DEVICES[id].name).join(' → ')}` : 'No tool chosen yet. Press it anyway and see what happens!';

  if (locked) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <Lock size={42} className="mx-auto mb-4 text-slate-500" />
        <h1 className="heading text-2xl">Experiment locked</h1>
        <p className="mt-2 text-slate-400">Complete the previous experiments to unlock Level {levelId}.</p>
        <Button className="mt-6" onClick={() => navigate('dashboard')}>
          <ArrowLeft size={16} /> Back to dashboard
        </Button>
      </div>
    );
  }

  const undoCoreProps = {
    onFire: fire,
    running,
    resultPct: result ? result.efficiency : null,
    resultOk: success,
    shakeKey,
  };

  return (
    <div className={`mx-auto max-w-7xl px-4 sm:px-6 ${demo ? 'py-4' : 'py-6'}`}>
      {!demo && (
        <div className="mb-6">
          <HudTitle title={exp.title} left={`Level ${exp.id}`} right={`${exp.difficulty}${progress.completed.includes(exp.id) ? ' · Replay' : ''}`} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Button size="sm" variant="secondary" onClick={() => navigate('dashboard')}>
              <ArrowLeft size={14} /> Back
            </Button>
            <PhaseSteps phase={phase} />
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* ─── BRIEFING: make it happen, then go undo it ─── */}
        {phase === 'brief' && (
          <motion.div key="brief" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid grid-cols-1 gap-6 [&>*]:min-w-0 lg:grid-cols-[1.2fr_1fr]">
            <Panel strong className="p-6">
              <p className="label mb-2">Mission briefing</p>
              <p className="mb-5 text-slate-300">{exp.original.story}</p>
              <OriginalConversion exp={exp} interactive onPlayed={() => setPlayed(true)} />
              <div className="mt-5 rounded-3xl border border-cyan-glow/30 bg-cyan-glow/5 p-4">
                <p className="label mb-1 text-cyan-300">Step 2 · Your mission</p>
                <p className="text-lg font-semibold text-white">{exp.mission}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-300">
                  Start with <EnergyBadge form={exp.input.form} joules={exp.input.joules} /> → bring it back as <EnergyBadge form={exp.target} />
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button size="lg" disabled={!played} onClick={() => setPhase('lab')}>
                  <RotateCcw size={18} /> Grab the boomerang
                </Button>
                {!played && <span className="text-xs text-slate-400">Press “Make it happen” first.</span>}
              </div>
            </Panel>
            <div className="space-y-4">
              <Panel className="p-5">
                <WattsonAssistant message={wattson.message} mood={wattson.mood} size={76} />
              </Panel>
              <Panel className="p-5 text-sm text-slate-300">
                <p className="label mb-2">Rewards</p>
                <ul className="space-y-1.5">
                  <li>• Complete the experiment: <b className="text-emerald-300">+{exp.reward} RP</b></li>
                  <li>• Right comeback tool on the first try: <b className="text-emerald-300">+50 RP</b></li>
                  <li>• Prediction within 10 J: <b className="text-emerald-300">+50 RP</b></li>
                  <li>• Identify where energy went: <b className="text-emerald-300">+50 RP</b></li>
                  <li>• Each quiz answer right first time: <b className="text-emerald-300">+25 RP</b></li>
                </ul>
                <p className="mt-2 text-xs text-slate-500">Points are earned once per run, so replays are for practice.</p>
              </Panel>
            </div>
          </motion.div>
        )}

        {/* ─── LAB: the UNDO console is the centre of everything ─── */}
        {phase === 'lab' && (
          <motion.div key="lab" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <Panel strong className="relative mb-4 overflow-visible p-4 sm:p-6">
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_50%_50%,rgba(34,230,255,0.12),transparent_55%)]" aria-hidden />
              <div className="relative grid grid-cols-1 items-center gap-6 [&>*]:min-w-0 md:grid-cols-[1fr_auto_1fr]">
                <RewindTimeline
                  before={exp.original.from}
                  now={exp.input.form}
                  nowJ={exp.input.joules}
                  pct={result ? result.efficiency : null}
                  running={running}
                  naive={naive}
                  lostJ={result ? Math.round((result.transferredJ + result.unconvertedJ) * 10) / 10 : undefined}
                />
                <div className="order-first flex flex-col items-center md:order-none">
                  <UndoCore {...undoCoreProps} hotkey size={184} caption={toolCaption} />
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-slate-500">Hold · Enter · Ctrl+Z</p>
                </div>
                <PredictionPanel
                  target={exp.target}
                  inputJ={exp.input.joules}
                  value={prediction}
                  onChange={setPrediction}
                  lastPrediction={lastPrediction}
                  actualJ={result ? result.recoveredJ : null}
                  disabled={running}
                />
              </div>
              <AnimatePresence>
                {naive && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="relative mt-4 overflow-hidden rounded-3xl border border-red-400/40 bg-red-500/10 p-4 text-sm"
                  >
                    <p className="font-display font-bold tracking-wider text-red-300">BOOMERANG LOST: NO WAY BACK</p>
                    <p className="mt-1 text-slate-200">
                      Pressing UNDO with no tool doesn’t make time run backwards. The {fmtJ(exp.input.joules)} is still here as {ENERGY[exp.input.form].label.toLowerCase()}. To get{' '}
                      {ENERGY[exp.target].label.toLowerCase()} back you need a <b>new conversion</b>: choose a comeback tool below, then press UNDO again.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </Panel>

            <div className={`grid grid-cols-1 gap-4 [&>*]:min-w-0 ${demo ? 'lg:grid-cols-[300px_1fr_360px]' : 'lg:grid-cols-[320px_1fr_340px]'}`}>
              {/* Left: tools */}
              <div className="space-y-4">
                <Panel className="p-4">
                  {demo && (
                    <div className="mb-4">
                      <OriginalConversion exp={exp} />
                    </div>
                  )}
                  {chainMode ? (
                    <>
                      <p className="label mb-2 text-cyan-300">Build your comeback machine</p>
                      <ChainBuilder deviceIds={exp.deviceIds} chain={chain} onChange={setChain} disabled={running} />
                      <div className="mt-4 rounded-3xl border border-white/10 bg-lab-950/50 p-3">
                        <label htmlFor="cold" className="label flex items-center gap-1.5">
                          <Thermometer size={13} className="text-sky-300" /> Cold reservoir: <span className="font-mono text-sky-200">{coldK} K</span>
                        </label>
                        <input id="cold" type="range" min={10} max={300} step={10} value={coldK} onChange={(e) => setColdK(Number(e.target.value))} className="mt-2 w-full accent-cyan-400" />
                        <p className="mt-1 text-[11px] text-slate-400">
                          Hot source 500 K. Carnot limit = 1 − {coldK}/500 = <b className="text-cyan-200">{Math.round(carnotLimit(ctx) * 1000) / 10}%</b>. 100% would need 0 K, which is unreachable.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="label mb-1 text-cyan-300">Choose your comeback tool</p>
                      <p className="mb-3 text-xs text-slate-400">Which device could turn {ENERGY[exp.input.form].short.toLowerCase()} energy back into {ENERGY[exp.target].short.toLowerCase()} energy?</p>
                      <DeviceSelector deviceIds={exp.deviceIds} selected={selected} onSelect={(id) => setSelected(id)} disabled={running} />
                    </>
                  )}
                  {/* On small screens, keep an UNDO button right next to the tools. */}
                  <div className="mt-5 flex justify-center lg:hidden">
                    <UndoCore {...undoCoreProps} size={120} />
                  </div>
                  {!demo && (
                    <div className="mt-3 flex flex-col items-center gap-1">
                      <button onClick={() => say(exp.wattson.hint, 'thinking')} className="flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-100">
                        <Lightbulb size={13} /> Ask WATTSON for a hint
                      </button>
                      {prediction === null && (
                        <button onClick={() => say(WATTSON.predictNudge, 'thinking')} className="text-[11px] text-violet-300 hover:text-violet-100">
                          Why should I predict first?
                        </button>
                      )}
                    </div>
                  )}
                </Panel>
              </div>

              {/* Center: energy flow */}
              <Panel className="relative p-4">
                <EnergyFlowDiagram input={exp.input} result={result} pendingDeviceIds={deviceIds} running={running} runKey={runKey} />
                <SimNote className="mt-3" />
              </Panel>

              {/* Right: meter + wattson */}
              <div className="space-y-4">
                <div className="relative px-2 py-3">
                  <span className="blob absolute inset-0 -z-10 bg-[#0e3029]/70 shadow-[0_7px_0_rgba(0,0,0,0.28)]" aria-hidden />
                  <UndoMeter result={result} large={demo} />
                </div>
                <WattsonAssistant message={wattson.message} mood={wattson.mood} size={58} compact />
                <EventLog max={8} />
              </div>
            </div>

            {/* Result + explanation */}
            <AnimatePresence>
              {result && (
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 grid grid-cols-1 gap-4 [&>*]:min-w-0 lg:grid-cols-[1fr_340px]">
                  <Panel className={`p-5 ${chainMode ? 'border-red-400/30' : success ? 'border-emerald-400/40' : 'border-amber-400/30'}`}>
                    {chainMode ? (
                      <PerfectUndoVerdict result={result} />
                    ) : (
                      <div className="flex items-start gap-3">
                        {success ? <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-300" size={26} /> : <XCircle className="mt-0.5 shrink-0 text-amber-300" size={26} />}
                        <div>
                          <p className={`font-display text-lg font-bold ${success ? 'text-emerald-300' : 'text-amber-300'}`}>
                            {success ? `IT CAME BACK: ${result.efficiency}%` : result.unconvertedJ > 0 ? 'BOOMERANG LOST: TOOL CAN’T CATCH THIS ENERGY' : 'BOOMERANG LOST: WRONG ENERGY FORM'}
                          </p>
                          <p className="mt-1 font-mono text-sm text-cyan-100">{resultEquation(result)}</p>
                          <p className="mt-2 text-sm text-slate-300">
                            {result.stages[0]?.incompatible ?? <GlossaryText text={DEVICES[result.deviceIds[0]].principle} />}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="mt-4">
                      <UndoBreakdown result={result} />
                    </div>

                    {(success || demo || chainMode) && (
                      <div className="mt-4">
                        <button onClick={() => setShowExplain((s) => !s)} className="flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-100">
                          <BookOpen size={15} /> {showExplain ? 'Hide' : 'Show'} why it isn’t a perfect return
                        </button>
                        <AnimatePresence>
                          {showExplain && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                                <GlossaryText text={exp.explanation} />
                              </p>
                              <p className="mt-2 rounded-2xl bg-emerald-500/5 p-3 text-sm font-medium text-emerald-200 ring-1 ring-emerald-400/20">Key idea: {exp.keyIdea}</p>
                              <p className="mt-2 text-[11px] text-slate-500">Tip: tap the dotted words to learn what they mean.</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}

                    {!demo && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {success && (
                          <Button variant="success" onClick={() => setPhase('analysis')}>
                            Investigate the missing energy <ChevronRight size={16} />
                          </Button>
                        )}
                        {chainMode && (
                          <Button
                            variant="success"
                            disabled={!canConclude}
                            onClick={() => {
                              award('L5:discovery', 100, 'Discovered the limit of reversibility');
                              say(exp.wattson.success, 'happy');
                              setPhase('analysis');
                            }}
                          >
                            Accept the verdict <ChevronRight size={16} />
                          </Button>
                        )}
                        {chainMode && !canConclude && <p className="self-center text-xs text-slate-400">Try at least one more different comeback machine first ({configsTried.length}/2).</p>}
                        {!success && !chainMode && <p className="self-center text-sm text-slate-400">Pick another tool and press UNDO again.</p>}
                      </div>
                    )}
                  </Panel>
                  <AttemptLog history={history} />
                </motion.div>
              )}
            </AnimatePresence>

            {demo && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="secondary" onClick={quickRun} disabled={running}>
                  <Lightbulb size={16} /> {chainMode ? 'Load heat engine' : 'Select correct tool'}
                </Button>
                <Button variant="ghost" onClick={resetExperiment}>
                  <RotateCcw size={16} /> RESET EXPERIMENT
                </Button>
              </div>
            )}
          </motion.div>
        )}

        {/* ─── ANALYSIS: Energy Detective ─── */}
        {phase === 'analysis' && (
          <motion.div key="analysis" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid grid-cols-1 gap-6 [&>*]:min-w-0 lg:grid-cols-[1fr_380px]">
            <Panel strong className="p-6">
              {chainMode && (
                <div className="mb-5 rounded-2xl border border-red-400/40 bg-gradient-to-r from-red-500/10 to-violet-500/10 p-5 text-center">
                  <p className="label text-red-300">Final verdict</p>
                  <p className="mt-1 font-display text-2xl font-black tracking-wider text-red-300 sm:text-3xl">PERFECT RETURN: NOT ACHIEVED</p>
                  <p className="mt-2 text-sm text-slate-300">
                    {configsTried.length} different comeback machines tried. Best recovery: {Math.max(...history.map((h) => h.eff), 0)}%. Energy destroyed: 0 J.
                  </p>
                </div>
              )}
              <p className="label mb-2">Why the boomerang didn’t come back whole</p>
              <p className="text-sm leading-relaxed text-slate-300">
                <GlossaryText text={exp.explanation} />
              </p>
              <p className="mt-3 rounded-2xl bg-emerald-500/5 p-3 text-sm font-medium text-emerald-200 ring-1 ring-emerald-400/20">Key idea: {exp.keyIdea}</p>
              <div className="mt-6 border-t border-white/5 pt-5">
                <KnowledgeQuiz
                  title="Energy Detective"
                  questions={[exp.detective]}
                  onAnswer={(_, correct, firstTry) => {
                    if (correct) {
                      unlockAchievement('energy-detective');
                      if (firstTry) award(`L${exp.id}:detective`, 50, 'Energy Detective: tracked the dissipated energy');
                      say(pick(WATTSON.correct), 'happy');
                    } else say(pick(WATTSON.incorrect), 'sad');
                  }}
                  onComplete={() => {
                    say(WATTSON.quizStart, 'idle');
                    setPhase('quiz');
                  }}
                />
              </div>
            </Panel>
            <div className="space-y-4">
              <Panel className="p-4">
                <UndoMeter result={result} />
              </Panel>
              <Panel className="p-4">
                <WattsonAssistant message={wattson.message} mood={wattson.mood} size={58} compact />
              </Panel>
            </div>
          </motion.div>
        )}

        {/* ─── QUIZ ─── */}
        {phase === 'quiz' && (
          <motion.div key="quiz" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mx-auto grid max-w-5xl grid-cols-1 gap-6 [&>*]:min-w-0 lg:grid-cols-[1fr_320px]">
            <Panel strong className="p-6">
              <KnowledgeQuiz
                questions={exp.quiz}
                onAnswer={(q, correct, firstTry) => {
                  if (correct) {
                    if (firstTry) award(`L${exp.id}:quiz:${q.id}`, 25, 'Knowledge check bonus');
                    say(pick(WATTSON.correct), 'happy');
                  } else say(pick(WATTSON.incorrect), 'sad');
                }}
                onComplete={(firstTry) => {
                  recordQuiz(exp.id, firstTry, exp.quiz.length);
                  completeLevel(exp.id);
                  play('success');
                  say(exp.id === TOTAL_LEVELS ? exp.wattson.success : WATTSON.levelComplete, 'happy');
                  setPhase('complete');
                }}
              />
            </Panel>
            <Panel className="p-4">
              <WattsonAssistant message={wattson.message} mood={wattson.mood} size={64} compact />
            </Panel>
          </motion.div>
        )}

        {/* ─── COMPLETE ─── */}
        {phase === 'complete' && (
          <motion.div key="complete" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-2xl">
            <Panel strong className="relative overflow-hidden p-8 text-center">
              <Confetti />
              <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.1 }} className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400/30 to-cyan-400/20 ring-1 ring-emerald-300/50">
                <Trophy size={40} className="text-emerald-300" />
              </motion.div>
              <p className="label text-emerald-300">Experiment complete</p>
              <h2 className="heading mt-1 text-2xl sm:text-3xl">{exp.title.toUpperCase()}</h2>
              {exp.id === TOTAL_LEVELS && (
                <div className="mt-4 rounded-3xl border border-amber-300/40 bg-amber-400/10 p-4">
                  <p className="font-display text-lg font-bold text-amber-200">🏆 MASTER OF REALITY</p>
                  <p className="text-sm text-amber-100/80">You faced the Perfect Return and discovered why the universe keeps the receipt.</p>
                </div>
              )}
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-3xl bg-white/5 p-3">
                  <p className="label text-[10px]">Came back</p>
                  <p className="font-display text-xl font-bold text-cyan-200">{progress.results[exp.id]?.efficiency ?? result?.efficiency ?? 0}%</p>
                </div>
                <div className="rounded-3xl bg-white/5 p-3">
                  <p className="label text-[10px]">Quiz</p>
                  <p className="font-display text-xl font-bold text-violet-300">
                    {progress.quiz[exp.id]?.firstTryCorrect ?? 0}/{exp.quiz.length}
                  </p>
                </div>
                <div className="rounded-3xl bg-white/5 p-3">
                  <p className="label text-[10px]">Total RP</p>
                  <p className="font-display text-xl font-bold text-emerald-300">{progress.points}</p>
                </div>
              </div>
              <div className="mt-5">
                <WattsonAssistant message={wattson.message} mood="happy" size={56} compact />
              </div>
              <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
                {exp.id < TOTAL_LEVELS ? (
                  <Button size="lg" onClick={() => navigate(`lab/${exp.id + 1}`)}>
                    Next experiment <ArrowRight size={18} />
                  </Button>
                ) : (
                  <Button size="lg" onClick={() => navigate('results')}>
                    <FileText size={18} /> View Lab Report
                  </Button>
                )}
                <Button size="lg" variant="secondary" onClick={() => navigate('dashboard')}>
                  Dashboard
                </Button>
              </div>
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PhaseSteps({ phase }: { phase: Phase }) {
  const steps: { id: Phase; label: string }[] = [
    { id: 'brief', label: 'Brief' },
    { id: 'lab', label: 'UNDO' },
    { id: 'analysis', label: 'Investigate' },
    { id: 'quiz', label: 'Quiz' },
    { id: 'complete', label: 'Done' },
  ];
  const idx = steps.findIndex((s) => s.id === phase);
  return (
    <ol className="flex items-center gap-1 overflow-x-auto text-[11px]">
      {steps.map((s, i) => (
        <li key={s.id} className="flex items-center gap-1">
          <span className={`whitespace-nowrap rounded-full px-2.5 py-1 font-medium ${i < idx ? 'bg-emerald-500/15 text-emerald-300' : i === idx ? 'bg-cyan-glow/20 text-cyan-100 ring-1 ring-cyan-glow/50' : 'bg-white/5 text-slate-500'}`}>
            {s.label}
          </span>
          {i < steps.length - 1 && <span className="text-slate-600">›</span>}
        </li>
      ))}
    </ol>
  );
}

/** Checklist that explains, run by run, why a perfect undo fails. */
function PerfectUndoVerdict({ result }: { result: ExperimentResult }) {
  const perfect = isPerfectUndo(result);
  const items = [
    { ok: result.balanced, text: `Energy conserved: ${fmtJ(result.totalInputJ)} in = ${fmtJ(result.totalInputJ)} accounted for` },
    { ok: result.recoveredJ >= 100, text: `All 100 J returned as mechanical energy (got ${fmtJ(result.recoveredJ)})` },
    { ok: result.transferredJ <= 0.01 && result.unconvertedJ <= 0.01, text: `Surroundings unchanged (${fmtJ(result.transferredJ + result.unconvertedJ)} spread out or left as heat)` },
    { ok: !result.stages.some((s) => s.externalIn), text: 'No extra work borrowed from outside' },
  ];
  return (
    <div>
      <p className={`font-display text-xl font-black tracking-wider ${perfect ? 'text-emerald-300' : 'text-red-300'}`}>PERFECT RETURN: {perfect ? 'ACHIEVED' : 'NOT ACHIEVED'}</p>
      <p className="mt-1 font-mono text-xs text-cyan-100">{resultEquation(result)}</p>
      <ul className="mt-3 space-y-1.5">
        {items.map((it) => (
          <li key={it.text} className="flex items-start gap-2 text-sm">
            {it.ok ? <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-300" /> : <XCircle size={16} className="mt-0.5 shrink-0 text-red-300" />}
            <span className={it.ok ? 'text-slate-200' : 'text-slate-300'}>{it.text}</span>
          </li>
        ))}
      </ul>
      {result.stages.map(
        (s, i) =>
          s.incompatible && (
            <p key={i} className="mt-2 text-xs text-red-300">
              Stage {i + 1}: {s.incompatible}
            </p>
          ),
      )}
    </div>
  );
}

function AttemptLog({ history }: { history: { label: string; eff: number; ok: boolean }[] }) {
  return (
    <Panel className="p-4">
      <p className="label mb-2">UNDO attempts (this session)</p>
      <div className="h-32">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={history.map((h, i) => ({ ...h, n: `#${i + 1}` }))} margin={{ top: 4, right: 4, bottom: 0, left: -28 }}>
            <XAxis dataKey="n" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{ background: '#0a1026', border: '1px solid rgba(34,230,255,0.3)', borderRadius: 12, fontSize: 12 }}
              formatter={(v: number) => [`${v}%`, 'Came back']}
              labelFormatter={(_, p) => p?.[0]?.payload?.label ?? ''}
              cursor={{ fill: 'rgba(34,230,255,0.06)' }}
            />
            <Bar dataKey="eff" radius={[4, 4, 0, 0]}>
              {history.map((h, i) => (
                <Cell key={i} fill={h.ok ? '#4ade80' : h.eff > 0 ? '#fbbf24' : '#f87171'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-2 max-h-28 space-y-1 overflow-y-auto text-[11px]">
        {history
          .map((h, i) => ({ ...h, i }))
          .reverse()
          .map((h) => (
            <li key={h.i} className="flex justify-between gap-2 text-slate-400">
              <span className="truncate">
                #{h.i + 1} {h.label}
              </span>
              <span className="font-mono text-slate-200">{h.eff}%</span>
            </li>
          ))}
      </ul>
    </Panel>
  );
}

function Confetti() {
  const colors = ['#22e6ff', '#4ade80', '#ffd84d', '#a78bfa', '#ff7a3d'];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 28 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute h-2 w-1.5 rounded-sm"
          style={{ left: `${(i * 37) % 100}%`, top: -10, background: colors[i % colors.length] }}
          animate={{ y: [0, 520], rotate: [0, 360 * (i % 2 ? 1 : -1)], opacity: [1, 0] }}
          transition={{ duration: 2.4 + (i % 5) * 0.3, delay: (i % 7) * 0.12, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}
