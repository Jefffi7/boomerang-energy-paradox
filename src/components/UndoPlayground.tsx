import { AnimatePresence, motion } from 'framer-motion';
import { FlaskConical, Hand, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { play } from '../lib/sound';
import { UndoCore } from './UndoCore';
import { Button } from './ui';

type Stage = 'ready' | 'sliding' | 'stopped' | 'undoing' | 'failed';

/**
 * The 15-second hook on the landing page: push a block, watch friction
 * turn its motion into heat, then try to UNDO it — and fail.
 */
export function UndoPlayground({ onEnterLab }: { onEnterLab: () => void }) {
  const [stage, setStage] = useState<Stage>('ready');
  const [shake, setShake] = useState(0);

  const push = () => {
    setStage('sliding');
    play('run');
    window.setTimeout(() => setStage('stopped'), 2200);
  };
  const undo = () => {
    if (stage === 'ready' || stage === 'sliding') {
      setShake((s) => s + 1);
      play('fail');
      return;
    }
    if (stage !== 'stopped' && stage !== 'failed') return;
    setStage('undoing');
    window.setTimeout(() => {
      setStage('failed');
      setShake((s) => s + 1);
      play('fail');
    }, 1600);
  };
  const reset = () => setStage('ready');

  const blockX = stage === 'ready' ? '4%' : '68%';
  const hot = stage !== 'ready' && stage !== 'sliding';

  const message: Record<Stage, string> = {
    ready: 'Step 1: give the block a push. It has 100 J of motion.',
    sliding: 'Friction is grabbing the block… motion is turning into heat.',
    stopped: 'It stopped. 100 J of motion is now 100 J of heat. Step 2: hold UNDO to get the motion back!',
    undoing: 'Boomerang away… asking the heat to gather up and push the block back…',
    failed: 'Boomerang came back empty. The heat spread into trillions of jiggling particles and won’t push the block back. The energy still exists, but it won’t simply come back. That’s the Energy Paradox.',
  };

  return (
    <div className="glass-strong overflow-hidden p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="label text-cyan-300">Try it now · 15-second experiment</p>
        {stage !== 'ready' && (
          <button onClick={reset} className="text-xs text-slate-400 hover:text-white">
            Reset
          </button>
        )}
      </div>

      <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <div>
          {/* Scene */}
          <div className="relative h-40 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-lab-900 to-lab-950">
            {/* floor */}
            <div className="absolute inset-x-0 bottom-8 h-px bg-slate-500/60" />
            <div className="absolute inset-x-0 bottom-0 h-8 bg-[repeating-linear-gradient(135deg,rgba(148,163,184,0.12)_0_6px,transparent_6px_12px)]" />
            {/* heat trail */}
            <motion.div
              className="absolute bottom-6 left-[8%] h-4 rounded-full bg-gradient-to-r from-orange-500/0 via-orange-500/70 to-red-500/80 blur-[3px]"
              animate={{ width: stage === 'ready' ? '0%' : '66%', opacity: stage === 'failed' ? 0.35 : 1 }}
              transition={{ duration: stage === 'sliding' ? 2 : 0.6, ease: 'easeOut' }}
            />
            {/* heat particles spreading out */}
            {hot &&
              Array.from({ length: 16 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="absolute h-1.5 w-1.5 rounded-full bg-orange-400"
                  style={{ left: `${12 + ((i * 41) % 60)}%`, bottom: 30 }}
                  animate={
                    stage === 'undoing'
                      ? { y: [-20, -4, -24], x: [0, 6, -4], opacity: [0.8, 1, 0.8] }
                      : { y: [-4, -50 - (i % 4) * 15], x: [0, ((i % 5) - 2) * 18], opacity: [1, 0] }
                  }
                  transition={{ duration: stage === 'undoing' ? 0.5 : 1.8 + (i % 3) * 0.4, repeat: Infinity, delay: (i % 6) * 0.2 }}
                />
              ))}
            {/* block */}
            <motion.div
              className="absolute bottom-8 grid h-14 w-16 place-items-center rounded-2xl border-2 font-mono text-[11px] font-bold"
              animate={{
                left: stage === 'undoing' ? ['68%', '64%', '68%', '65%', '68%'] : blockX,
                borderColor: hot ? '#ff7a3d' : '#a78bfa',
                backgroundColor: hot ? 'rgba(255,122,61,0.18)' : 'rgba(167,139,250,0.15)',
                color: hot ? '#fdba74' : '#ddd6fe',
              }}
              transition={stage === 'sliding' ? { duration: 2.1, ease: [0.2, 0.7, 0.3, 1] } : { duration: stage === 'undoing' ? 1.5 : 0.5 }}
            >
              {hot ? '🔥 warm' : stage === 'sliding' ? '→ →' : 'block'}
            </motion.div>
            {/* energy readout */}
            <div className="absolute left-3 top-3 flex gap-2 text-[11px] font-mono">
              <span className="rounded-full bg-energy-mechanical/15 px-2 py-0.5 text-energy-mechanical">motion {hot ? '0 J' : '100 J'}</span>
              <span className="rounded-full bg-energy-thermal/15 px-2 py-0.5 text-energy-thermal">heat {hot ? '100 J' : '0 J'}</span>
            </div>
            <AnimatePresence>
              {stage === 'failed' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute right-3 top-3 rounded-2xl border border-red-400/50 bg-red-500/15 px-3 py-1 font-display text-xs font-bold tracking-widest text-red-300"
                >
                  CAME BACK EMPTY
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={stage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`mt-4 min-h-[48px] text-sm leading-relaxed ${stage === 'failed' ? 'text-slate-100' : 'text-slate-300'}`}
            >
              {message[stage]}
            </motion.p>
          </AnimatePresence>

          <div className="mt-3 flex flex-wrap gap-2">
            {stage === 'ready' && (
              <Button onClick={push}>
                <Hand size={16} /> Push the block
              </Button>
            )}
            {stage === 'failed' && (
              <>
                <Button onClick={onEnterLab}>
                  <FlaskConical size={16} /> Investigate in the Energy Lab
                </Button>
                <Button variant="secondary" onClick={undo}>
                  <RotateCcw size={16} /> Try UNDO again
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex justify-center">
          <UndoCore
            onFire={undo}
            running={stage === 'undoing'}
            resultPct={stage === 'failed' ? 0 : null}
            shakeKey={shake}
            size={150}
            caption={stage === 'stopped' ? 'Hold me!' : stage === 'ready' || stage === 'sliding' ? 'Nothing to fetch yet' : undefined}
          />
        </div>
      </div>
    </div>
  );
}
