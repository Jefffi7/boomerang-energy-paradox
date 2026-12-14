import { AnimatePresence, motion } from 'framer-motion';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// Tap-to-learn glossary: key science words in explanations become
// buttons that open a short, plain-language definition.

export const GLOSSARY: { match: string; term: string; def: string }[] = [
  { match: 'second law', term: 'Second Law of Thermodynamics', def: 'In any real process the total entropy (spread-out-ness of energy) never decreases. It is why heat flows hot → cold and why no engine turns all heat into work.' },
  { match: 'entropy', term: 'Entropy', def: 'A measure of how spread out energy is. Ordered motion has low entropy; the same energy as random particle jiggling (heat) has high entropy.' },
  { match: 'carnot', term: 'Carnot limit', def: 'The best possible efficiency of any heat engine: 1 − T_cold / T_hot (in kelvin). It only reaches 100% at absolute zero, which is impossible.' },
  { match: 'heat engine', term: 'Heat engine', def: 'A machine that runs in cycles, taking heat from something hot, doing work, and dumping the rest of the heat into something colder.' },
  { match: 'conserved', term: 'Conservation of energy', def: 'Energy is never created or destroyed. It only changes form or moves. The total always adds up.' },
  { match: 'dissipat', term: 'Dissipation', def: 'Energy spreading out into the surroundings (usually as heat or sound). It still exists but is much harder to use.' },
  { match: 'surroundings', term: 'Surroundings', def: 'Everything outside the device: the air, the table, the room. Energy “lost” from a device has really moved here.' },
  { match: 'irreversible', term: 'Irreversible process', def: 'A process that cannot be run backwards to restore BOTH the system and its surroundings. Friction and heat flow make processes irreversible.' },
  { match: 'reversible', term: 'Reversible process', def: 'An ideal process that could run backwards leaving no trace anywhere. Real processes only approach it.' },
  { match: 'efficiency', term: 'Efficiency', def: 'Useful energy out ÷ energy in × 100%. It tells you how much came back in the form you wanted, not how much exists.' },
  { match: 'friction', term: 'Friction', def: 'A force between surfaces that turns ordered motion into random particle motion (thermal energy).' },
  { match: 'thermal energy', term: 'Thermal energy', def: 'The energy of the random jiggling of particles. More jiggling = hotter.' },
  { match: 'resistance', term: 'Electrical resistance', def: 'Opposition to current in a wire or component. It turns some electrical energy into heat.' },
  { match: 'electrochemical', term: 'Electrochemical reaction', def: 'A chemical reaction that moves electrons. Batteries store energy this way; rechargeable ones can run the reaction backwards.' },
  { match: 'cyclic', term: 'Cyclic process', def: 'A process that returns the engine to its starting state each cycle, so it can keep running. That return trip is why heat must be rejected.' },
];

function Term({ children, def, term }: { children: ReactNode; def: string; term: string }) {
  const [pos, setPos] = useState<{ left: number; top: number; below: boolean } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const open = pos !== null;
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e.type === 'pointerdown' && btn.current?.contains(e.target as Node)) return;
      setPos(null);
    };
    window.addEventListener('pointerdown', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);
  const toggle = () => {
    if (open || !btn.current) return setPos(null);
    const r = btn.current.getBoundingClientRect();
    const left = Math.min(Math.max(8, r.left + r.width / 2 - 136), window.innerWidth - 280);
    const below = r.top < 170;
    setPos({ left, top: below ? r.bottom + 8 : r.top - 8, below });
  };
  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={toggle}
        className="cursor-help border-b border-dotted border-cyan-300/80 text-cyan-100 hover:text-white"
        aria-expanded={open}
      >
        {children}
      </button>
      {createPortal(
        <AnimatePresence>
          {pos && (
            <motion.span
              initial={{ opacity: 0, y: pos.below ? -4 : 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="tooltip"
              style={{ position: 'fixed', left: pos.left, top: pos.top, transform: pos.below ? undefined : 'translateY(-100%)' }}
              className="z-[80] block w-[272px] rounded-3xl border border-cyan-glow/40 bg-lab-800 p-3 text-left text-xs font-normal leading-relaxed text-slate-200 shadow-glow"
            >
              <span className="mb-1 block font-semibold text-cyan-200">{term}</span>
              {def}
            </motion.span>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

const RE = new RegExp(`(${GLOSSARY.map((g) => g.match).join('|')})[a-z]*`, 'gi');

/** Renders text with the first occurrence of each glossary word made tappable. */
export function GlossaryText({ text }: { text: string }) {
  const seen = new Set<string>();
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(RE)) {
    const key = m[1].toLowerCase();
    const g = GLOSSARY.find((x) => x.match === key)!;
    if (seen.has(g.term)) continue;
    seen.add(g.term);
    parts.push(text.slice(last, m.index));
    parts.push(
      <Term key={m.index} term={g.term} def={g.def}>
        {m[0]}
      </Term>,
    );
    last = (m.index ?? 0) + m[0].length;
  }
  parts.push(text.slice(last));
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>{p}</Fragment>
      ))}
    </>
  );
}
