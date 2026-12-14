import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, BookOpen, ChevronLeft, ChevronRight, Eye, FlaskConical, MousePointerClick, Play, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { EnergyFlowDiagram } from '../components/EnergyFlowDiagram';
import { UndoMeter } from '../components/UndoMeter';
import { WattsonAssistant } from '../components/WattsonAssistant';
import { Button, Panel, SectionTitle, SimNote } from '../components/ui';
import { useGame } from '../context/GameContext';
import { runExperiment } from '../lib/energyEngine';
import { navigate } from '../lib/router';

const STEPS = [
  { icon: Eye, title: 'Observe an energy conversion', text: 'Each experiment starts with something that already happened — e.g. a solar panel turned light into electricity.', wattson: 'First, look at what happened. Light went in, electricity came out.' },
  { icon: BookOpen, title: 'Understand input and output', text: 'Note the original energy input and output. Your goal is to get back the ORIGINAL form of energy.', wattson: 'We have 100 J of electrical energy. We want light back.' },
  { icon: MousePointerClick, title: 'Choose a comeback tool & predict', text: 'Pick the device you think can recover the original form, then predict how many joules will come back. (Pressing UNDO with no tool? Try it — time won’t rewind.)', wattson: 'An LED takes electrical energy in. I predict… a lot of light. Not all of it.' },
  { icon: Play, title: 'Hold the UNDO button', text: 'The UNDO button is the hero of the lab. Hold it (or press Ctrl+Z) and watch the rewind timeline and energy flow. Line thickness shows joules.', wattson: 'Rewinding! Watch the particles: yellow is light, orange is heat.' },
  { icon: BarChart3, title: 'See how far back you got', text: 'The rewind timeline and Comeback Meter show how much came back, how much spread into the surroundings, and how close your prediction was.', wattson: '80 J of light, 20 J of heat. We got 80% of the way back. Every joule accounted for!' },
  { icon: Search, title: 'Learn why', text: 'Tap the dotted science words to learn them, track down where the missing energy went, and pass a short knowledge check to earn Recovery Points.', wattson: 'Energy was conserved — but we did not get it ALL back as light. Interesting...' },
];

export function HowToPlay() {
  const { progress } = useGame();
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const s = STEPS[step];

  // The animated example: an LED run, revealed progressively as steps advance.
  const input = useMemo(() => ({ form: 'electrical' as const, joules: 100 }), []);
  const result = useMemo(() => runExperiment(input, ['led'], 'light'), [input]);
  const showDevice = step >= 2;
  const showResult = step >= 3;

  useEffect(() => {
    if (!auto) return;
    const id = window.setTimeout(() => setStep((x) => (x + 1) % STEPS.length), 4200);
    return () => window.clearTimeout(id);
  }, [step, auto]);

  const go = (n: number) => {
    setAuto(false);
    setStep((n + STEPS.length) % STEPS.length);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <SectionTitle kicker="Training module" title="How to play">
        Six steps from observation to discovery. Follow the animated example on the right.
      </SectionTitle>

      <div className="grid grid-cols-1 gap-6 [&>*]:min-w-0 lg:grid-cols-2">
        <div className="space-y-2.5">
          {STEPS.map((st, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all ${
                i === step ? 'border-cyan-glow/60 bg-cyan-glow/[0.07] shadow-glow' : 'border-white/5 bg-white/[0.02] hover:border-white/20'
              }`}
            >
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-3xl font-display text-sm font-bold ${i === step ? 'bg-cyan-glow text-lab-950' : i < step ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-slate-400'}`}>
                {i + 1}
              </span>
              <span>
                <span className="flex items-center gap-2 font-semibold text-white">
                  <st.icon size={16} className="text-cyan-300" /> {st.title}
                </span>
                <AnimatePresence initial={false}>
                  {i === step && (
                    <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-1 block overflow-hidden text-sm text-slate-300">
                      {st.text}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </button>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => go(step - 1)} aria-label="Previous step">
                <ChevronLeft size={16} /> Back
              </Button>
              <Button variant="ghost" size="sm" onClick={() => go(step + 1)} aria-label="Next step">
                Next <ChevronRight size={16} />
              </Button>
            </div>
            <Button onClick={() => navigate(progress.player ? 'dashboard' : 'setup')}>
              <FlaskConical size={16} /> Start experimenting
            </Button>
          </div>
        </div>

        <Panel strong className="p-5">
          <WattsonAssistant message={s.wattson} mood={step >= 4 ? 'happy' : step === 5 ? 'thinking' : 'idle'} size={60} compact className="mb-4" />
          <EnergyFlowDiagram input={input} result={showResult ? result : null} pendingDeviceIds={showDevice ? ['led'] : []} runKey={showResult ? 1 : 0} />
          <AnimatePresence>
            {step >= 4 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 border-t border-white/5 pt-4">
                <UndoMeter result={result} />
              </motion.div>
            )}
          </AnimatePresence>
          <SimNote className="mt-3" />
        </Panel>
      </div>
    </div>
  );
}
