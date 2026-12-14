import { motion } from 'framer-motion';
import { Atom, FlaskConical, HelpCircle, Lightbulb, MonitorPlay, Sun, Thermometer, Zap } from 'lucide-react';
import { UndoPlayground } from '../components/UndoPlayground';
import { WattsonAssistant } from '../components/WattsonAssistant';
import { Button, Panel, Boomerang } from '../components/ui';
import { useGame } from '../context/GameContext';
import { WATTSON } from '../data/wattsonLines';
import { navigate } from '../lib/router';

export function LandingPage() {
  const { progress } = useGame();
  return (
    <div className="relative overflow-x-hidden">
      {/* glowing lab rings */}
      <div className="pointer-events-none absolute left-1/2 top-24 -z-10 h-[520px] w-[520px] -translate-x-1/2 rounded-full border border-cyan-glow/10 sm:h-[680px] sm:w-[680px]">
        <div className="absolute inset-10 animate-[spinSlow_40s_linear_infinite] rounded-full border border-dashed border-violet-400/15" />
        <div className="absolute inset-24 rounded-full bg-cyan-glow/5 blur-3xl" />
      </div>

      <section className="mx-auto flex max-w-6xl flex-col items-center px-4 pb-16 pt-12 text-center sm:pt-20">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="label mb-5 rounded-full border border-jungle-gold/40 bg-black/40 px-4 py-1.5 text-jungle-gold">
          An interactive physics game · The Overgrown Energy Lab
        </motion.p>
        <div className="relative">
          {/* the boomerang loops around the title and comes back */}
          <motion.div
            className="absolute left-1/2 top-1/2 z-10 -ml-6 -mt-6"
            animate={{ x: [-260, 0, 260, 0, -260], y: [10, -90, 10, 70, 10], rotate: [0, 360, 720, 1080, 1440], scale: [0.8, 0.6, 0.8, 1.1, 0.8] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden
          >
            <Boomerang size={48} />
          </motion.div>
          <h1 className="flex font-display text-[3.4rem] leading-none sm:text-8xl md:text-9xl" aria-label="Boomerang">
            {'BOOMERANG'.split('').map((ch, i) => (
              <motion.span
                key={i}
                className="text-gold inline-block"
                initial={{ opacity: 0, y: -60, rotate: -20 }}
                animate={{ opacity: 1, y: 0, rotate: i % 2 ? 4 : -4 }}
                transition={{ delay: 0.1 + i * 0.07, type: 'spring', stiffness: 380, damping: 12 }}
                whileHover={{ y: -12, rotate: 0 }}
                aria-hidden
              >
                {ch}
              </motion.span>
            ))}
          </h1>
        </div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-5 -rotate-2 rounded-full bg-gradient-to-b from-[#7ee8c7] to-[#2fb594] px-6 py-1.5 font-display text-lg tracking-[0.2em] text-[#06231c] shadow-[0_5px_0_#11634f] sm:text-2xl">
          THE ENERGY PARADOX
        </motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-4 text-base font-semibold text-cyan-200/90 sm:text-lg">
          “Everything comes back… but never all of it.”
        </motion.p>
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          What happens when you try to reverse the universe? Enter the Energy Lab, experiment with energy conversions, and discover why some things can never be perfectly undone.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }} className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={() => navigate('setup')} className="min-w-[230px]">
            <FlaskConical size={20} /> START EXPERIMENT
          </Button>
          <Button size="lg" variant="secondary" onClick={() => navigate('how')}>
            <HelpCircle size={20} /> HOW TO PLAY
          </Button>
        </motion.div>
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          onClick={() => navigate('demo/1')}
          className="mt-4 flex items-center gap-2 text-sm text-slate-400 underline-offset-4 hover:text-cyan-200 hover:underline"
        >
          <MonitorPlay size={15} /> Judge Demo Mode
          {progress.player && <span className="text-slate-600">· saved game: {progress.player.name}</span>}
        </motion.button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }} className="mt-14 w-full max-w-4xl space-y-6 text-left">
          <WattsonAssistant message={WATTSON.landing} mood="happy" size={92} />
          <UndoPlayground onEnterLab={() => navigate('setup')} />
        </motion.div>
      </section>

      {/* Mini loop: light → electrical → light + heat */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <Panel className="p-6 sm:p-8">
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div>
              <p className="label mb-2 text-cyan-300">The science behind the game</p>
              <h2 className="heading mb-4 text-2xl">Energy is never destroyed… so why doesn’t it all come back?</h2>
              <ul className="space-y-3 text-sm leading-relaxed text-slate-300">
                <li className="flex gap-3">
                  <Atom className="mt-0.5 shrink-0 text-cyan-300" size={18} />
                  <span>
                    <b className="text-white">Conservation:</b> energy cannot be created or destroyed — every joule is always accounted for.
                  </span>
                </li>
                <li className="flex gap-3">
                  <Thermometer className="mt-0.5 shrink-0 text-orange-300" size={18} />
                  <span>
                    <b className="text-white">Dissipation:</b> every real conversion spreads some energy into the surroundings, usually as heat.
                  </span>
                </li>
                <li className="flex gap-3">
                  <Zap className="mt-0.5 shrink-0 text-violet-300" size={18} />
                  <span>
                    <b className="text-white">The Second Law:</b> spread-out energy is less available for useful work, so a perfect reversal is out of reach.
                  </span>
                </li>
              </ul>
              <p className="mt-5 rounded-3xl border border-emerald-400/25 bg-emerald-500/5 p-3 text-sm font-medium text-emerald-200">
                “Energy cannot be destroyed, but its ability to do useful work can be reduced.”
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 sm:gap-4">
              {[
                { Icon: Sun, label: '100 J light', c: 'text-energy-light', b: 'border-energy-light/40' },
                { Icon: Zap, label: 'electrical', c: 'text-energy-electrical', b: 'border-energy-electrical/40' },
                { Icon: Lightbulb, label: '80 J light + 20 J heat', c: 'text-energy-light', b: 'border-energy-thermal/50' },
              ].map(({ Icon, label, c, b }, i) => (
                <div key={i} className="flex items-center gap-2 sm:gap-4">
                  {i > 0 && (
                    <motion.span className="text-cyan-300" animate={{ x: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.4, delay: i * 0.2 }}>
                      →
                    </motion.span>
                  )}
                  <div className="flex flex-col items-center gap-2">
                    <motion.div
                      animate={{ boxShadow: ['0 0 0px rgba(34,230,255,0)', '0 0 24px rgba(34,230,255,0.35)', '0 0 0px rgba(34,230,255,0)'] }}
                      transition={{ repeat: Infinity, duration: 2.4, delay: i * 0.5 }}
                      className={`grid h-16 w-16 place-items-center rounded-2xl border bg-lab-900 sm:h-20 sm:w-20 ${b}`}
                    >
                      <Icon className={c} size={30} />
                    </motion.div>
                    <span className="max-w-[90px] text-center text-[11px] text-slate-400">{label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </section>
    </div>
  );
}
