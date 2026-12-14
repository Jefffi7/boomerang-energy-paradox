import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Lightbulb, Search } from 'lucide-react';
import { Fragment, useState } from 'react';
import { Panel, SectionTitle } from '../components/ui';
import { ARCHIVE } from '../data/archive';
import { ENERGY } from '../data/energyForms';

export function EnergyArchive() {
  const [open, setOpen] = useState<string | null>(ARCHIVE[0].id);
  const [q, setQ] = useState('');
  const list = ARCHIVE.filter((c) => (c.title + c.summary + c.body.join(' ')).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <SectionTitle kicker="Knowledge library" title="THE ENERGY ARCHIVE">
        Short, accurate briefings on the physics behind every experiment. Tap a card to expand it.
      </SectionTitle>

      <div className="relative mb-5">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search the archive (e.g. entropy, efficiency)…"
          aria-label="Search the archive"
          className="w-full rounded-3xl border border-white/10 bg-lab-900/70 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-glow/60 focus:outline-none"
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {list.map((c, i) => {
          const isOpen = open === c.id;
          return (
            <motion.div key={c.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className={isOpen ? 'md:col-span-2' : ''}>
              <Panel className={`overflow-hidden transition-colors ${isOpen ? 'border-cyan-glow/40' : ''}`}>
                <button onClick={() => setOpen(isOpen ? null : c.id)} className="flex w-full items-center gap-4 p-4 text-left" aria-expanded={isOpen}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-cyan-400/20 to-violet-500/20 font-display text-sm font-bold text-cyan-200">
                    {String(ARCHIVE.indexOf(c) + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold text-white">{c.title}</span>
                    <span className="block text-sm text-slate-400">{c.summary}</span>
                  </span>
                  <ChevronDown size={18} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <div className="grid gap-5 border-t border-white/5 p-5 md:grid-cols-[1fr_auto]">
                        <div className="space-y-2 text-sm leading-relaxed text-slate-300">
                          {c.body.map((b, k) => (
                            <p key={k}>{b}</p>
                          ))}
                          <p className="flex gap-2 rounded-2xl bg-amber-500/5 p-3 text-amber-100 ring-1 ring-amber-400/20">
                            <Lightbulb size={16} className="mt-0.5 shrink-0 text-amber-300" /> {c.example}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2 rounded-3xl border border-white/5 bg-lab-950/60 p-4 md:max-w-xs">
                          {c.diagram.map((d, k) => (
                            <Fragment key={k}>
                              {k > 0 && c.id !== 'types' && <span className="text-cyan-300">→</span>}
                              <motion.span
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.1 + k * 0.12 }}
                                className="rounded-2xl border px-3 py-1.5 text-xs font-semibold"
                                style={{
                                  borderColor: d.form ? ENERGY[d.form].color + '80' : 'rgba(255,255,255,0.15)',
                                  color: d.form ? ENERGY[d.form].color : '#e2e8f0',
                                  background: d.form ? ENERGY[d.form].color + '15' : 'rgba(255,255,255,0.03)',
                                }}
                              >
                                {d.label}
                              </motion.span>
                            </Fragment>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Panel>
            </motion.div>
          );
        })}
        {list.length === 0 && <p className="col-span-2 py-10 text-center text-slate-500">No entries match “{q}”.</p>}
      </div>
    </div>
  );
}
