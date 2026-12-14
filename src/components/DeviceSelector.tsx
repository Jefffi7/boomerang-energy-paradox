import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { DEVICES } from '../data/devices';
import { ENERGY } from '../data/energyForms';
import { play } from '../lib/sound';
import { HexTile, ICONS } from './ui';

/** Single-device picker for levels 1–4: character-select hexagons + a detail plate. */
export function DeviceSelector({ deviceIds, selected, onSelect, disabled }: { deviceIds: string[]; selected: string | null; onSelect: (id: string) => void; disabled?: boolean }) {
  const sel = selected ? DEVICES[selected] : null;
  return (
    <div>
      <div className="grid grid-cols-3 gap-2.5">
        {deviceIds.map((id) => {
          const d = DEVICES[id];
          const Icon = ICONS[d.icon];
          const on = selected === id;
          return (
            <div key={id} className="flex flex-col items-center gap-1.5">
              <HexTile color={on ? '#ffb547' : '#22e6ff'} selected={on} marker="✓" label={d.name} disabled={disabled} onClick={() => onSelect(id)}>
                <Icon size={30} className={on ? 'text-amber-200' : 'text-cyan-200'} />
              </HexTile>
              <span className={`nameplate w-full truncate px-1 text-[10px] ${on ? 'border-amber-300/60 text-amber-100' : ''}`}>{d.name.replace('Electric ', '').replace('Rechargeable ', '')}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-3 min-h-[70px] rounded-2xl border border-white/10 bg-black/30 p-3">
        {sel ? (
          <>
            <p className="font-display text-sm tracking-wide text-white">{sel.name}</p>
            <p className="mt-0.5 text-xs leading-snug text-slate-300">{sel.description}</p>
            <p className="mt-1.5 flex flex-wrap items-center gap-1 text-[10px] uppercase tracking-wider text-slate-500">
              Accepts:
              {sel.accepts.map((f) => (
                <span key={f} className={ENERGY[f].text}>
                  {ENERGY[f].short}
                </span>
              ))}
            </p>
          </>
        ) : (
          <p className="text-xs text-slate-400">Tap a hexagon to pick your comeback tool and read what it does.</p>
        )}
      </div>
    </div>
  );
}

/** Chain builder for the final challenge: combine up to `max` devices in order. */
export function ChainBuilder({
  deviceIds,
  chain,
  onChange,
  max = 3,
  disabled,
}: {
  deviceIds: string[];
  chain: string[];
  onChange: (c: string[]) => void;
  max?: number;
  disabled?: boolean;
}) {
  return (
    <div>
      <p className="label mb-2">Your device chain ({chain.length}/{max})</p>
      <div className="mb-4 flex min-h-[56px] flex-wrap items-center gap-2 rounded-3xl border border-dashed border-cyan-glow/30 bg-lab-950/40 p-2">
        <span className="rounded-2xl bg-energy-thermal/15 px-2 py-1 text-xs font-semibold text-energy-thermal">100 J heat</span>
        {chain.length === 0 && <span className="text-xs text-slate-500">Add devices below…</span>}
        {chain.map((id, i) => {
          const d = DEVICES[id];
          const Icon = ICONS[d.icon];
          return (
            <span key={i} className="flex items-center gap-2">
              <ArrowRight size={14} className="text-slate-500" />
              <span className="flex items-center gap-1.5 rounded-2xl border border-cyan-glow/40 bg-cyan-glow/10 py-1 pl-2 pr-1 text-xs text-cyan-100">
                <Icon size={14} /> {d.name}
                <button
                  disabled={disabled}
                  onClick={() => onChange(chain.filter((_, k) => k !== i))}
                  className="rounded-full p-0.5 text-cyan-200/70 hover:bg-red-500/20 hover:text-red-200"
                  aria-label={`Remove ${d.name}`}
                >
                  <Trash2 size={12} />
                </button>
              </span>
            </span>
          );
        })}
      </div>
      <div className="space-y-2">
        {deviceIds.map((id) => {
          const d = DEVICES[id];
          const Icon = ICONS[d.icon];
          return (
            <button
              key={id}
              disabled={disabled || chain.length >= max}
              onClick={() => {
                play('select');
                onChange([...chain, id]);
              }}
              className="group flex w-full items-center gap-3 rounded-3xl border border-white/10 bg-white/[0.03] p-2.5 text-left transition hover:border-cyan-glow/40 hover:bg-white/[0.06] disabled:opacity-40"
            >
              <span className="hex grid h-10 w-9 shrink-0 place-items-center bg-gradient-to-b from-teal-700/70 to-lab-900 text-slate-200 group-hover:text-cyan-200">
                <Icon size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-sm font-semibold text-white">
                  {d.name}
                  {d.theoretical && <span className="rounded-full bg-violet-500/20 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-violet-200">Ideal</span>}
                </span>
                <span className="block truncate text-[11px] text-slate-400">
                  {d.accepts.map((f) => ENERGY[f].short).join('/')} in · {d.description}
                </span>
              </span>
              <Plus size={16} className="text-slate-500 group-hover:text-cyan-200" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
