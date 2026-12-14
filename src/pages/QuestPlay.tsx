import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, FlaskConical, Lightbulb, Lock, Play, RotateCcw, Star, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { UndoCore } from '../components/UndoCore';
import { WattsonAssistant } from '../components/WattsonAssistant';
import { Boomerang, Button, HexTile, ICONS, fmtJ } from '../components/ui';
import { useGame } from '../context/GameContext';
import { DEFAULT_CTX, DEVICES } from '../data/devices';
import { ENERGY } from '../data/energyForms';
import { TOTAL_LEVELS, getExperiment } from '../data/experiments';
import { WATTSON, pick } from '../data/wattsonLines';
import { runExperiment } from '../lib/energyEngine';
import { navigate } from '../lib/router';
import { play } from '../lib/sound';
import type { EnergyForm, Experiment, ExperimentResult, QuizQuestion } from '../types';

// ─────────────────────────────────────────────────────────────
//  QUEST MODE — the friendly, one-thing-at-a-time way to play.
//  Story → pick a tool → guess → hold UNDO → see what came back
//  → two quick questions → stars. The full lab stays one tap away.
// ─────────────────────────────────────────────────────────────

type Step = 'story' | 'pick' | 'guess' | 'undo' | 'result' | 'why' | 'bonus' | 'done';
const STEPS: { id: Step; label: string }[] = [
  { id: 'story', label: 'Story' },
  { id: 'pick', label: 'Tool' },
  { id: 'guess', label: 'Guess' },
  { id: 'undo', label: 'UNDO' },
  { id: 'result', label: 'Result' },
  { id: 'why', label: 'Why?' },
  { id: 'bonus', label: 'Bonus' },
  { id: 'done', label: 'Stars' },
];

const EMOJI: Partial<Record<EnergyForm, string>> = { light: '💡', electrical: '⚡', mechanical: '🌀', thermal: '🔥', chemical: '🔋', sound: '🔊' };
const emoji = (f: EnergyForm) => EMOJI[f] ?? ENERGY[f].symbol;

type Bucket = 'all' | 'most' | 'half' | 'little';
const GUESSES: { id: Bucket; label: string; sub: string; icon: string }[] = [
  { id: 'all', label: 'All of it!', sub: '100 J', icon: '💯' },
  { id: 'most', label: 'Most of it', sub: '60–99 J', icon: '😊' },
  { id: 'half', label: 'About half', sub: '35–59 J', icon: '🤔' },
  { id: 'little', label: 'Not much', sub: 'under 35 J', icon: '😬' },
];
const bucketOf = (pct: number): Bucket => (pct >= 99.5 ? 'all' : pct >= 60 ? 'most' : pct >= 35 ? 'half' : 'little');

const shortName = (id: string) => DEVICES[id].name.replace('Electric ', '').replace('Rechargeable ', '').replace(' System', '');

export function QuestPlay({ levelId }: { levelId: number }) {
  const exp = getExperiment(levelId)!;
  const chain = exp.mode === 'chain';
  const { progress, say, wattson, award, recordAttempt, recordResult, recordQuiz, completeLevel, recordStars, unlockAchievement } = useGame();

  const [step, setStep] = useState<Step>('story');
  const [selected, setSelected] = useState<string | null>(null);
  const [machine, setMachine] = useState<string[]>([]);
  const [wrongTools, setWrongTools] = useState<string[]>([]);
  const [guess, setGuess] = useState<Bucket | null>(null);
  const [result, setResult] = useState<ExperimentResult | null>(null);
  const [running, setRunning] = useState(false);
  const [machinesTried, setMachinesTried] = useState<string[]>([]);
  const [best, setBest] = useState(0);
  const [guessHit, setGuessHit] = useState(false);
  const [bonusFirstTry, setBonusFirstTry] = useState(0);
  const [hint, setHint] = useState(false);

  const locked = levelId > progress.unlockedLevel;
  const ok = !!result && (chain || result.deviceIds[0] === exp.correctDeviceId);

  useEffect(() => {
    say(exp.wattson.intro, 'idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId]);

  const stars = useMemo(() => {
    if (chain) return [machinesTried.length >= 2, machinesTried.length >= 3, guessHit];
    return [true, wrongTools.length === 0, guessHit];
  }, [chain, machinesTried.length, wrongTools.length, guessHit]);
  const starGoals = chain
    ? ['Try 2 different machines', 'Try 3 different machines', 'Guess how much comes back']
    : ['Bring the energy back', 'Pick the right tool first try', 'Guess how much comes back'];

  const fire = () => {
    if (running) return;
    const ids = chain ? machine : selected ? [selected] : [];
    if (!ids.length) {
      play('fail');
      say(pick(WATTSON.naiveUndo), 'shocked');
      return;
    }
    setRunning(true);
    play('run');
    say(pick(WATTSON.running), 'thinking');
    recordAttempt(exp.id);
    window.setTimeout(() => {
      const r = runExperiment(exp.input, ids, exp.target, DEFAULT_CTX);
      setResult(r);
      setRunning(false);
      const right = chain || ids[0] === exp.correctDeviceId;
      const hit = guess !== null && bucketOf(r.efficiency) === guess;
      if (right) {
        recordResult(exp.id, { efficiency: r.efficiency, recoveredJ: r.recoveredJ, transferredJ: r.transferredJ, totalInputJ: r.totalInputJ, deviceIds: ids });
        setBest((b) => Math.max(b, r.efficiency));
        if (hit) {
          setGuessHit(true);
          award(`L${exp.id}:predict`, 50, 'Great guess!');
        }
      }
      if (chain) {
        const key = ids.join('>');
        setMachinesTried((m) => (m.includes(key) ? m : [...m, key]));
        play('fail');
        say(r.recoveredJ > 0 ? `${fmtJ(r.recoveredJ)} of motion came back… and ${fmtJ(r.transferredJ)} slipped away as heat.` : 'Zero motion came back. The heat just spread out even more!', 'sad');
      } else if (right) {
        play('success');
        say(exp.wattson.success, 'happy');
        award(`L${exp.id}:device`, wrongTools.length ? 25 : 50, wrongTools.length ? 'Found the right tool' : 'Right tool on the first try!');
      } else {
        play('fail');
        setWrongTools((w) => (w.includes(ids[0]) ? w : [...w, ids[0]]));
        say(exp.wattson.wrong[ids[0]] ?? pick(WATTSON.incorrect), 'sad');
      }
      setStep('result');
    }, 1400);
  };

  const finish = (bonusCorrectFirstTry: number) => {
    recordQuiz(exp.id, bonusCorrectFirstTry, 1);
    completeLevel(exp.id);
    recordStars(exp.id, stars.filter(Boolean).length);
    play('achievement');
    say(exp.id === TOTAL_LEVELS ? exp.wattson.success : WATTSON.levelComplete, 'happy');
    setStep('done');
  };

  if (locked) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <Lock size={42} className="mx-auto mb-4 text-slate-500" />
        <h1 className="heading text-2xl">Still covered in vines!</h1>
        <p className="mt-2 text-slate-400">Finish the earlier levels to unlock Level {levelId}.</p>
        <Button className="mt-6" onClick={() => navigate('dashboard')}>
          <ArrowLeft size={16} /> Level map
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-5 sm:py-8">
      {/* top bar: back, level, step dots */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <button onClick={() => navigate('dashboard')} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-black/30 text-slate-200 ring-2 ring-white/10 hover:text-white" aria-label="Back to level map">
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0 text-center">
          <p className="font-display text-xs uppercase tracking-widest text-jungle-gold">Level {exp.id}</p>
          <h1 className="truncate font-display text-xl text-white sm:text-2xl">{exp.title}</h1>
        </div>
        <button onClick={() => navigate(`science/${exp.id}`)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-black/30 text-cyan-200 ring-2 ring-white/10 hover:text-white" title="Open the full science lab" aria-label="Open the full science lab">
          <FlaskConical size={18} />
        </button>
      </div>
      <StepDots step={step} />

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }} className="mt-5">
          {step === 'story' && <StoryStep exp={exp} goals={starGoals} onNext={() => setStep('pick')} />}

          {step === 'pick' && (
            <Card>
              <Question>
                {chain ? (
                  <>
                    Build a machine to turn the {emoji('thermal')} heat back into {emoji('mechanical')} motion
                  </>
                ) : (
                  <>
                    Which tool can turn {emoji(exp.input.form)} {ENERGY[exp.input.form].short.toLowerCase()} back into {emoji(exp.target)} {ENERGY[exp.target].short.toLowerCase()}?
                  </>
                )}
              </Question>
              {chain && <p className="mb-3 text-center text-sm text-slate-400">Tap up to 3 parts in order. Energy flows left → right.</p>}
              <div className={`mx-auto grid gap-3 ${chain ? 'max-w-xl grid-cols-3 sm:grid-cols-5' : 'max-w-md grid-cols-3'}`}>
                {exp.deviceIds.map((id) => {
                  const d = DEVICES[id];
                  const Icon = ICONS[d.icon];
                  const wrong = wrongTools.includes(id);
                  const on = chain ? machine.includes(id) : selected === id;
                  return (
                    <div key={id} className="flex flex-col items-center gap-1.5">
                      <HexTile
                        color={wrong ? '#f87171' : on ? '#ffb547' : '#22e6ff'}
                        selected={on}
                        dim={wrong}
                        marker={chain ? String(machine.indexOf(id) + 1) : '✓'}
                        label={d.name}
                        onClick={() => {
                          if (chain) setMachine((m) => (m.includes(id) ? m.filter((x) => x !== id) : m.length >= 3 ? m : [...m, id]));
                          else setSelected(id);
                        }}
                      >
                        <span className="relative">
                          <Icon size={34} className={wrong ? 'text-red-300' : on ? 'text-amber-200' : 'text-cyan-100'} />
                          {wrong && <X size={22} className="absolute -right-3 -top-3 text-red-400" />}
                        </span>
                      </HexTile>
                      <span className="text-center text-xs font-semibold text-slate-200">{shortName(id)}</span>
                    </div>
                  );
                })}
              </div>

              {chain && (
                <div className="mt-4 flex min-h-[44px] flex-wrap items-center justify-center gap-2">
                  <Chip>{emoji('thermal')} Heat</Chip>
                  {machine.map((id) => (
                    <span key={id} className="flex items-center gap-2">
                      <ArrowRight size={14} className="text-slate-500" />
                      <Chip>{shortName(id)}</Chip>
                    </span>
                  ))}
                  {!machine.length && <span className="text-sm text-slate-500">→ ?</span>}
                </div>
              )}

              {!chain && selected && (
                <motion.p key={selected} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-4 max-w-md text-center text-sm text-slate-300">
                  <b className="text-white">{DEVICES[selected].name}:</b> {DEVICES[selected].description}
                </motion.p>
              )}

              <div className="mt-6 flex flex-col items-center gap-3">
                <Button size="lg" disabled={chain ? !machine.length : !selected} onClick={() => setStep(guess ? 'undo' : 'guess')}>
                  {chain ? 'Use this machine' : 'Use this tool'} <ArrowRight size={18} />
                </Button>
                {!hint ? (
                  <button onClick={() => setHint(true)} className="flex items-center gap-1.5 text-sm text-jungle-gold hover:text-amber-200">
                    <Lightbulb size={15} /> Need a hint?
                  </button>
                ) : (
                  <p className="max-w-md text-center text-sm text-amber-100">💡 {exp.wattson.hint}</p>
                )}
              </div>
            </Card>
          )}

          {step === 'guess' && (
            <Card>
              <Question>Quick guess! How much {emoji(exp.target)} {ENERGY[exp.target].short.toLowerCase()} will come back?</Question>
              <p className="-mt-2 mb-5 text-center text-sm text-slate-400">You started with {fmtJ(exp.input.joules)}. A good guess earns a ⭐</p>
              <div className="mx-auto grid max-w-lg grid-cols-2 gap-3">
                {GUESSES.map((g) => (
                  <motion.button
                    key={g.id}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      play('select');
                      setGuess(g.id);
                      setStep('undo');
                    }}
                    className="blob flex flex-col items-center bg-gradient-to-b from-[#1d4d43] to-[#0e2a24] px-3 py-5 text-center shadow-[0_6px_0_rgba(0,0,0,0.35)] ring-2 ring-white/10 hover:ring-cyan-300/60"
                  >
                    <span className="text-3xl">{g.icon}</span>
                    <span className="mt-1 font-display text-lg text-white">{g.label}</span>
                    <span className="text-xs text-slate-400">{g.sub}</span>
                  </motion.button>
                ))}
              </div>
            </Card>
          )}

          {step === 'undo' && (
            <Card>
              <Question>Now hold the UNDO button!</Question>
              <div className="flex flex-col items-center">
                <div className="mb-2 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-300">
                  <Chip>
                    {emoji(exp.input.form)} {fmtJ(exp.input.joules)}
                  </Chip>
                  <ArrowRight size={14} className="text-slate-500" />
                  <Chip>{chain ? machine.map(shortName).join(' → ') : shortName(selected!)}</Chip>
                  <ArrowRight size={14} className="text-slate-500" />
                  <Chip>{emoji(exp.target)} ?</Chip>
                </div>
                <UndoCore onFire={fire} running={running} hotkey size={210} caption={running ? 'The boomerang is flying…' : 'Hold it until the ring fills up'} />
                <button onClick={() => setStep('pick')} className="mt-3 text-sm text-slate-400 hover:text-white" disabled={running}>
                  ← change {chain ? 'machine' : 'tool'}
                </button>
              </div>
            </Card>
          )}

          {step === 'result' && result && (
            <ResultStep
              exp={exp}
              result={result}
              ok={ok}
              chain={chain}
              guess={guess}
              tries={machinesTried.length}
              best={best}
              onRetry={() => {
                setResult(null);
                if (chain) setMachine([]);
                else setSelected(null);
                setStep('pick');
              }}
              onNext={() => setStep('why')}
            />
          )}

          {step === 'why' && (
            <QuestionStep
              title="Energy detective 🔍"
              intro={exp.keyIdea}
              q={exp.detective}
              onAnswer={(correct, firstTry) => {
                if (correct) {
                  unlockAchievement('energy-detective');
                  if (firstTry) award(`L${exp.id}:detective`, 50, 'Energy Detective');
                  say(pick(WATTSON.correct), 'happy');
                } else say(pick(WATTSON.incorrect), 'sad');
              }}
              onNext={() => setStep('bonus')}
            />
          )}

          {step === 'bonus' && (
            <QuestionStep
              title="Bonus question ⚡"
              q={exp.quiz[0]}
              onAnswer={(correct, firstTry) => {
                if (correct) {
                  if (firstTry) {
                    setBonusFirstTry(1);
                    award(`L${exp.id}:quiz:${exp.quiz[0].id}`, 25, 'Bonus question');
                  }
                  say(pick(WATTSON.correct), 'happy');
                } else say(pick(WATTSON.incorrect), 'sad');
              }}
              onNext={() => finish(bonusFirstTry)}
            />
          )}

          {step === 'done' && <DoneStep exp={exp} stars={stars} goals={starGoals} best={best} />}
        </motion.div>
      </AnimatePresence>

      {step !== 'done' && (
        <div className="mt-6">
          <WattsonAssistant message={wattson.message || exp.wattson.intro} mood={wattson.mood} size={56} compact />
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── pieces ───────────────────────── */

function Card({ children }: { children: React.ReactNode }) {
  return <div className="glass-strong px-4 py-6 sm:px-8 sm:py-8">{children}</div>;
}

function Question({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-5 text-center font-display text-2xl leading-snug text-white sm:text-3xl">{children}</h2>;
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-black/35 px-3 py-1 text-sm font-semibold text-slate-100 ring-1 ring-white/10">{children}</span>;
}

function StepDots({ step }: { step: Step }) {
  const idx = STEPS.findIndex((s) => s.id === step);
  return (
    <div className="flex items-center justify-center gap-1.5" aria-label={`Step ${idx + 1} of ${STEPS.length}: ${STEPS[idx].label}`}>
      {STEPS.map((s, i) => (
        <motion.span
          key={s.id}
          layout
          className={`h-2.5 rounded-full ${i < idx ? 'w-2.5 bg-emerald-400' : i === idx ? 'w-8 bg-jungle-gold' : 'w-2.5 bg-white/15'}`}
          title={s.label}
        />
      ))}
    </div>
  );
}

function StoryStep({ exp, goals, onNext }: { exp: Experiment; goals: string[]; onNext: () => void }) {
  const [state, setState] = useState<'idle' | 'playing' | 'done'>('idle');
  const Icon = ICONS[exp.original.icon];
  const from = ENERGY[exp.original.from];
  const to = ENERGY[exp.original.to];
  const go = () => {
    setState('playing');
    play('run');
    window.setTimeout(() => {
      setState('done');
      play('select');
    }, 2000);
  };
  return (
    <Card>
      <p className="mb-5 text-center text-lg text-slate-200 sm:text-xl">{exp.tagline}</p>

      {/* the scene */}
      <div className="relative mx-auto flex max-w-md items-center justify-between">
        <motion.div animate={state === 'playing' ? { scale: [1, 0.8, 1] } : {}} transition={{ repeat: Infinity, duration: 0.7 }} className="blob grid h-20 w-20 place-items-center text-4xl shadow-[0_6px_0_rgba(0,0,0,0.3)]" style={{ background: `${from.color}33` }}>
          {emoji(exp.original.from)}
        </motion.div>
        <div className="relative mx-2 h-16 flex-1">
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full" style={{ backgroundImage: `linear-gradient(90deg, ${from.color}, ${to.color})`, opacity: 0.5 }} />
          {state === 'playing' &&
            [0, 1, 2, 3].map((i) => (
              <motion.span
                key={i}
                className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full"
                style={{ boxShadow: `0 0 10px ${from.color}` }}
                animate={{ left: ['0%', '92%'], backgroundColor: [from.color, to.color] }}
                transition={{ duration: 0.9, repeat: 1, delay: i * 0.22, ease: 'linear' }}
              />
            ))}
          <motion.span
            animate={state === 'playing' ? { rotate: [0, 10, -10, 0] } : {}}
            transition={{ repeat: Infinity, duration: 0.4 }}
            className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lab-800 ring-4 ring-white/10"
          >
            <Icon size={26} className="text-cyan-100" />
          </motion.span>
        </div>
        <motion.div
          animate={state === 'done' ? { scale: [0.6, 1.2, 1] } : {}}
          className="blob-2 grid h-20 w-20 place-items-center text-4xl shadow-[0_6px_0_rgba(0,0,0,0.3)]"
          style={{ background: `${to.color}33`, opacity: state === 'idle' ? 0.45 : 1 }}
        >
          {emoji(exp.original.to)}
        </motion.div>
      </div>
      <p className="mt-2 text-center text-xs text-slate-400">
        {from.short} → {exp.original.device} → {to.short}
      </p>

      <div className="mt-6 flex flex-col items-center gap-3">
        {state === 'idle' && (
          <Button size="lg" onClick={go}>
            <Play size={18} /> Make it happen
          </Button>
        )}
        {state === 'playing' && <p className="font-display text-lg text-cyan-200">Converting…</p>}
        {state === 'done' && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <p className="font-display text-2xl text-white">It happened! 😮</p>
            <p className="mt-1 text-slate-300">
              Your mission: get the {emoji(exp.target)} <b>{ENERGY[exp.target].short.toLowerCase()}</b> back.
            </p>
            <Button size="lg" className="mt-4" onClick={onNext}>
              Let’s UNDO it! <ArrowRight size={18} />
            </Button>
          </motion.div>
        )}
      </div>

      <div className="mx-auto mt-7 max-w-md rounded-[26px] bg-black/25 p-4">
        <p className="mb-2 text-center font-display text-sm uppercase tracking-wider text-jungle-gold">Win 3 stars</p>
        <ul className="space-y-1.5 text-sm text-slate-200">
          {goals.map((g) => (
            <li key={g} className="flex items-center gap-2">
              <Star size={16} className="shrink-0 fill-jungle-gold text-jungle-gold" /> {g}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

function CountUp({ to, duration = 1.1 }: { to: number; duration?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / (duration * 1000));
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);
  return <>{v}</>;
}

function ResultStep({
  exp,
  result,
  ok,
  chain,
  guess,
  tries,
  best,
  onRetry,
  onNext,
}: {
  exp: Experiment;
  result: ExperimentResult;
  ok: boolean;
  chain: boolean;
  guess: Bucket | null;
  tries: number;
  best: number;
  onRetry: () => void;
  onNext: () => void;
}) {
  const lost = result.finalPackets.filter((p) => p.role !== 'recovered');
  const back = result.recoveredJ;
  const total = result.totalInputJ;

  if (!ok) {
    // wrong tool: a funny, short "nope" card
    const made = result.finalPackets.filter((p) => p.joules > 0 && p.form !== exp.target).sort((a, b) => b.joules - a.joules);
    const gotJ = result.recoveredJ;
    return (
      <Card>
        <motion.div initial={{ rotate: -8, scale: 0.6 }} animate={{ rotate: [8, -6, 4, 0], scale: 1 }} className="mb-2 text-center text-6xl">
          💥
        </motion.div>
        <Question>Boomerang lost!</Question>
        <p className="mx-auto max-w-md text-center text-slate-300">
          That tool made{' '}
          {made.slice(0, 2).map((p, i) => (
            <span key={i}>
              {i > 0 && ' and '}
              <b className="text-white">
                {fmtJ(p.joules)} of {emoji(p.form)} {ENERGY[p.form].short.toLowerCase()}
              </b>
            </span>
          ))}
          … but {gotJ > 0 ? `only ${fmtJ(gotJ)} of` : 'zero'} {emoji(exp.target)} {ENERGY[exp.target].short.toLowerCase()}.
        </p>
        <div className="mt-6 text-center">
          <Button size="lg" onClick={onRetry}>
            <RotateCcw size={18} /> Try another tool
          </Button>
        </div>
      </Card>
    );
  }

  const guessRight = guess !== null && bucketOf(result.efficiency) === guess;
  return (
    <Card>
      <motion.div initial={{ x: -120, rotate: -200, opacity: 0 }} animate={{ x: 0, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 12 }} className="mx-auto mb-1 w-fit">
        <Boomerang size={64} />
      </motion.div>
      <p className="text-center font-display text-lg uppercase tracking-wider text-jungle-gold">{chain ? 'Your machine brought back' : 'It came back with'}</p>
      <p className="text-center font-display text-6xl text-white sm:text-7xl">
        <CountUp to={Math.round(back)} /> J
      </p>
      <p className="text-center text-slate-300">
        of {emoji(exp.target)} {ENERGY[exp.target].short.toLowerCase()}, out of {fmtJ(total)}
      </p>

      {/* the split bar */}
      <div className="mx-auto mt-5 flex h-7 max-w-lg overflow-hidden rounded-full bg-black/40 ring-2 ring-white/10">
        <motion.div initial={{ width: 0 }} animate={{ width: `${(back / total) * 100}%` }} transition={{ duration: 1.1, ease: 'easeOut' }} style={{ background: ENERGY[exp.target].color }} />
        {lost.map((p, i) => (
          <motion.div
            key={i}
            initial={{ width: 0 }}
            animate={{ width: `${(p.joules / total) * 100}%` }}
            transition={{ duration: 0.8, delay: 1 + i * 0.15 }}
            className="border-l-2 border-black/30"
            style={{ background: ENERGY[p.form].color, opacity: 0.7 }}
          />
        ))}
      </div>

      <div className="mx-auto mt-4 flex max-w-lg flex-wrap justify-center gap-2">
        {lost
          .filter((p) => p.joules > 0)
          .map((p, i) => (
            <motion.span key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: [10, -4, 0] }} transition={{ delay: 1.3 + i * 0.2 }}>
              <Chip>
                {emoji(p.form)} {fmtJ(p.joules)} {p.role === 'unconverted' ? 'still stuck as' : 'escaped as'} {ENERGY[p.form].short.toLowerCase()}
              </Chip>
            </motion.span>
          ))}
      </div>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }} className="mt-3 text-center text-sm text-emerald-200">
        Nothing was destroyed: {fmtJ(back)} + {fmtJ(total - back)} = {fmtJ(total)} ✔
      </motion.p>

      {guess && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }} className={`mx-auto mt-4 max-w-md rounded-[22px] px-4 py-2 text-center text-sm ${guessRight ? 'bg-emerald-500/15 text-emerald-200' : 'bg-amber-500/10 text-amber-100'}`}>
          {guessRight
            ? '⭐ Great guess! You saw that coming.'
            : guess === 'all'
              ? 'You guessed “All of it”. Almost everyone does! That surprise is exactly the paradox.'
              : `You guessed “${GUESSES.find((g) => g.id === guess)!.label}”. Not quite, but now you know!`}
        </motion.p>
      )}

      <div className="mt-6 flex flex-col items-center gap-3">
        {chain ? (
          <>
            <p className="text-center text-sm text-slate-300">
              Machines tried: <b className="text-white">{tries}</b> · best so far: <b className="text-white">{best}%</b>. Can ANY machine get all 100 J back?
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="lg" onClick={onRetry}>
                <RotateCcw size={18} /> Try another machine
              </Button>
              <Button size="lg" variant="secondary" disabled={tries < 2} onClick={onNext}>
                {tries < 2 ? 'Try 1 more first' : 'I give up, why?'} <ArrowRight size={18} />
              </Button>
            </div>
          </>
        ) : (
          <Button size="lg" onClick={onNext}>
            Where did the rest go? <ArrowRight size={18} />
          </Button>
        )}
      </div>
    </Card>
  );
}

function QuestionStep({ title, intro, q, onAnswer, onNext }: { title: string; intro?: string; q: QuizQuestion; onAnswer: (correct: boolean, firstTry: boolean) => void; onNext: () => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  const solved = picked.includes(q.correctIndex);
  return (
    <Card>
      <p className="mb-2 text-center font-display text-sm uppercase tracking-wider text-jungle-gold">{title}</p>
      {intro && <p className="mx-auto mb-4 max-w-md rounded-[22px] bg-emerald-500/10 px-4 py-2 text-center text-sm text-emerald-100">💡 {intro}</p>}
      <Question>{q.question}</Question>
      <div className="mx-auto grid max-w-xl gap-3">
        {q.options.map((o, i) => {
          const tried = picked.includes(i);
          const right = i === q.correctIndex;
          return (
            <motion.button
              key={i}
              disabled={solved || tried}
              whileHover={!solved && !tried ? { x: 4 } : {}}
              animate={tried && !right ? { x: [0, -8, 8, -4, 0] } : {}}
              onClick={() => {
                const firstTry = picked.length === 0;
                setPicked((p) => [...p, i]);
                play(right ? 'success' : 'fail');
                onAnswer(right, firstTry);
              }}
              className={`flex items-center gap-3 rounded-[26px] px-4 py-3.5 text-left text-base font-semibold ring-2 transition-colors ${
                tried && right ? 'bg-emerald-500/20 text-emerald-100 ring-emerald-400' : tried ? 'bg-red-500/10 text-red-200/70 ring-red-400/40' : 'bg-black/30 text-slate-100 ring-white/10 hover:ring-cyan-300/60'
              }`}
            >
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display ${tried && right ? 'bg-emerald-400 text-[#05301a]' : tried ? 'bg-red-400/40 text-white' : 'bg-white/10 text-white'}`}>
                {tried ? (right ? '✓' : '✗') : String.fromCharCode(65 + i)}
              </span>
              {o}
            </motion.button>
          );
        })}
      </div>
      <AnimatePresence>
        {solved && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 text-center">
            <p className="mx-auto max-w-lg text-sm text-slate-300">{q.explanation}</p>
            <Button size="lg" className="mt-4" onClick={onNext}>
              Continue <ArrowRight size={18} />
            </Button>
          </motion.div>
        )}
        {!solved && picked.length > 0 && <p className="mt-4 text-center text-sm text-amber-200">Not that one. Try again!</p>}
      </AnimatePresence>
    </Card>
  );
}

function DoneStep({ exp, stars, goals, best }: { exp: Experiment; stars: boolean[]; goals: string[]; best: number }) {
  const { progress } = useGame();
  const count = stars.filter(Boolean).length;
  const last = exp.id === TOTAL_LEVELS;
  return (
    <Card>
      <Confetti />
      <p className="text-center font-display text-lg uppercase tracking-wider text-jungle-gold">{last ? 'Final challenge faced!' : 'Level complete!'}</p>
      <div className="my-4 flex items-end justify-center gap-2">
        {stars.map((on, i) => (
          <motion.div key={i} initial={{ scale: 0, rotate: -90 }} animate={{ scale: i === 1 ? 1.25 : 1, rotate: 0 }} transition={{ delay: 0.3 + i * 0.35, type: 'spring', stiffness: 260, damping: 12 }} onAnimationStart={() => on && window.setTimeout(() => play('points'), 300 + i * 350)}>
            <Star size={i === 1 ? 72 : 56} className={on ? 'fill-jungle-gold text-amber-500 drop-shadow-[0_0_14px_rgba(255,204,77,0.8)]' : 'fill-white/5 text-white/20'} />
          </motion.div>
        ))}
      </div>
      <ul className="mx-auto max-w-sm space-y-1 text-sm">
        {goals.map((g, i) => (
          <li key={g} className={`flex items-center gap-2 ${stars[i] ? 'text-amber-100' : 'text-slate-500'}`}>
            <Star size={14} className={stars[i] ? 'fill-jungle-gold text-jungle-gold' : 'text-slate-600'} /> {g}
          </li>
        ))}
      </ul>
      {last && (
        <p className="mx-auto mt-5 max-w-md rounded-[22px] bg-amber-400/10 px-4 py-3 text-center text-sm text-amber-100">
          🏆 <b>PERFECT RETURN: NOT ACHIEVED</b>, and that’s the lesson. Energy is never destroyed, but once it spreads out as heat it can never all come back. Best machine: {best}%.
        </p>
      )}
      <div className="mt-5 flex justify-center gap-6 text-center">
        <div>
          <p className="font-display text-3xl text-white">{progress.points}</p>
          <p className="text-xs uppercase tracking-wider text-slate-400">Points</p>
        </div>
        <div>
          <p className="font-display text-3xl text-white">{Object.values(progress.stars ?? {}).reduce((a, b) => a + b, 0)}</p>
          <p className="text-xs uppercase tracking-wider text-slate-400">Total stars</p>
        </div>
      </div>
      <div className="mt-6 flex flex-col items-center justify-center gap-2 sm:flex-row">
        {!last ? (
          <Button size="lg" onClick={() => navigate(`lab/${exp.id + 1}`)}>
            Next level <ArrowRight size={18} />
          </Button>
        ) : (
          <Button size="lg" onClick={() => navigate('results')}>
            See my Lab Report <ArrowRight size={18} />
          </Button>
        )}
        {count < 3 && (
          <Button size="lg" variant="secondary" onClick={() => window.location.reload()}>
            <RotateCcw size={18} /> Replay for 3 ⭐
          </Button>
        )}
      </div>
      <p className="mt-4 text-center text-sm">
        <button onClick={() => navigate(`science/${exp.id}`)} className="text-cyan-300 underline-offset-4 hover:underline">
          🔬 Curious? Open the full science lab for this level
        </button>
      </p>
    </Card>
  );
}

function Confetti() {
  const colors = ['#22e6ff', '#4ade80', '#ffcc4d', '#e8559a', '#c4b5fd', '#ff9f2e'];
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {Array.from({ length: 60 }).map((_, i) => (
        <motion.span
          key={i}
          className={`absolute ${i % 3 === 0 ? 'h-3 w-3 rounded-full' : i % 3 === 1 ? 'h-3 w-2 rounded-sm' : 'h-2 w-4 rounded-full'}`}
          style={{ left: `${(i * 37) % 100}%`, top: -20, background: colors[i % colors.length] }}
          animate={{ y: ['0vh', '110vh'], x: [0, (i % 2 ? 1 : -1) * (20 + (i % 5) * 15)], rotate: [0, 540 * (i % 2 ? 1 : -1)] }}
          transition={{ duration: 2.6 + (i % 6) * 0.35, delay: (i % 10) * 0.08, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}
