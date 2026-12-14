import { motion } from 'framer-motion';
import { ArrowDown, GitBranch, Sparkles } from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import { DEVICES } from '../data/devices';
import { ENERGY } from '../data/energyForms';
import type { EnergyForm, EnergyPacket, ExperimentResult } from '../types';
import { ICONS, fmtJ } from './ui';

// ─────────────────────────────────────────────────────────────
//  ENERGY FLOW VISUALISATION
//  Renders any ExperimentResult (single device or a chain) as a
//  Sankey-style SVG: line thickness ∝ joules, particles coloured
//  and shaped by energy form. A "simple diagram" mode shows the
//  same data as plain boxes and arrows.
// ─────────────────────────────────────────────────────────────

interface Props {
  input: EnergyPacket;
  result: ExperimentResult | null;
  /** Devices currently selected (shown as pending before a run). */
  pendingDeviceIds?: string[];
  running?: boolean;
  runKey?: number;
}

const W = 420;

type Node = { id: string; x: number; y: number; w: number; h: number; kind: 'input' | 'device' | 'output'; form?: EnergyForm; label: string; sub?: string; deviceId?: string; bad?: boolean; recovered?: boolean };
type Edge = { id: string; from: Node; to: Node; form: EnergyForm; joules: number; bad?: boolean; delay: number };

function layout(input: EnergyPacket, result: ExperimentResult | null, pending: string[]) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const stagesIds = result ? result.stages.map((s) => s.deviceId) : pending;
  const multi = stagesIds.length > 1;
  const cx = multi ? 165 : W / 2;
  const inputNode: Node = { id: 'in', x: cx, y: 38, w: 190, h: 50, kind: 'input', form: input.form, label: ENERGY[input.form].label, sub: fmtJ(input.joules) };
  nodes.push(inputNode);
  const total = result?.totalInputJ ?? input.joules;

  let prev = inputNode;
  let prevForm = input.form;
  let prevJ = input.joules;
  const stageY = (i: number) => 150 + i * 128;

  stagesIds.forEach((id, i) => {
    const d = DEVICES[id];
    const stage = result?.stages[i];
    const node: Node = {
      id: `dev${i}`,
      x: cx,
      y: stageY(i),
      w: 176,
      h: 52,
      kind: 'device',
      label: d?.name ?? id,
      sub: stage?.incompatible ? 'Incompatible input' : stage ? `${fmtJ(stage.inputJ + (stage.externalIn?.joules ?? 0))} in` : 'Ready',
      deviceId: id,
      bad: !!stage?.incompatible,
    };
    nodes.push(node);
    edges.push({ id: `e-in-${i}`, from: prev, to: node, form: prevForm, joules: prevJ, bad: !!stage?.incompatible, delay: i * 0.6 });

    if (stage?.externalIn) {
      const ext: Node = {
        id: `ext${i}`,
        x: 368,
        y: node.y - 64,
        w: 96,
        h: 40,
        kind: 'input',
        form: stage.externalIn.form,
        label: '+ Extra work',
        sub: fmtJ(stage.externalIn.joules),
      };
      nodes.push(ext);
      edges.push({ id: `e-ext-${i}`, from: ext, to: node, form: ext.form!, joules: stage.externalIn.joules, delay: i * 0.6 });
    }

    if (stage && !stage.incompatible) {
      const isLast = i === stagesIds.length - 1;
      if (!isLast) {
        // waste branches to the right column for intermediate stages
        stage.outputs
          .filter((o) => !o.carried)
          .forEach((o, k) => {
            const wn: Node = {
              id: `w${i}-${k}`,
              x: 368,
              y: node.y + 46 + k * 46,
              w: 96,
              h: 38,
              kind: 'output',
              form: o.form,
              label: ENERGY[o.form].short,
              sub: fmtJ(o.joules),
            };
            nodes.push(wn);
            edges.push({ id: `e-w${i}-${k}`, from: node, to: wn, form: o.form, joules: o.joules, delay: i * 0.6 + 0.4 });
          });
        const c = stage.outputs.find((o) => o.carried)!;
        prevForm = c.form;
        prevJ = c.joules;
      }
    }
    prev = node;
  });

  // Final row: everything that leaves at the end of the chain.
  let yFinal = stagesIds.length ? stageY(stagesIds.length - 1) + 140 : 0;
  if (result) {
    const lastIdx = result.stages.findIndex((s) => s.incompatible);
    const last = lastIdx >= 0 ? lastIdx : result.stages.length - 1;
    const finals = result.finalPackets.filter((p) => p.stage === last || p.role === 'unconverted');
    const lastStage = result.stages[last];
    const n = finals.length;
    finals.forEach((p, k) => {
      const w = Math.min(150, (W - 20) / n - 10);
      const on: Node = {
        id: `out${k}`,
        x: (W * (k + 0.5)) / n,
        y: yFinal,
        w,
        h: 56,
        kind: 'output',
        form: p.form,
        label: ENERGY[p.form].short,
        sub: fmtJ(p.joules),
        recovered: p.role === 'recovered',
        bad: p.role === 'unconverted',
      };
      nodes.push(on);
      const from = p.role === 'unconverted' && lastStage?.incompatible ? nodes.find((x) => x.id === `dev${last}`)! : nodes.find((x) => x.id === `dev${last}`)!;
      edges.push({ id: `e-out-${k}`, from, to: on, form: p.form, joules: p.joules, bad: p.role === 'unconverted', delay: last * 0.6 + 0.5 });
    });
  } else if (!stagesIds.length) {
    yFinal = 0;
  }
  const H = Math.max(...nodes.map((n) => n.y + n.h / 2)) + 24;
  return { nodes, edges, H, total };
}

function edgePath(e: Edge) {
  const x1 = e.from.x;
  const y1 = e.from.y + e.from.h / 2;
  const x2 = e.to.x;
  const y2 = e.to.y - e.to.h / 2;
  if (e.to.x > e.from.x + 120 && Math.abs(e.to.y - e.from.y) < 140 && e.to.kind !== 'device') {
    // side branch (waste): leave from right edge
    const sx = e.from.x + e.from.w / 2;
    const sy = e.from.y;
    const tx = e.to.x - e.to.w / 2;
    const ty = e.to.y;
    return `M${sx},${sy} C${sx + 40},${sy} ${tx - 40},${ty} ${tx},${ty}`;
  }
  if (e.from.kind === 'input' && e.from.id.startsWith('ext')) {
    const sx = e.from.x;
    const sy = e.from.y + e.from.h / 2;
    const tx = e.to.x + e.to.w / 2;
    const ty = e.to.y;
    return `M${sx},${sy} C${sx},${ty} ${tx + 30},${ty} ${tx},${ty}`;
  }
  const my = (y1 + y2) / 2;
  return `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`;
}

function Particle({ form, path, i, n, dur }: { form: EnergyForm; path: string; i: number; n: number; dur: number }) {
  const color = ENERGY[form].color;
  const begin = `${(i / n) * dur}s`;
  const motionEl = <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={begin} path={path} />;
  if (form === 'chemical')
    return (
      <polygon points="0,-4 3.5,-2 3.5,2 0,4 -3.5,2 -3.5,-2" fill="none" stroke={color} strokeWidth="1.5">
        {motionEl}
      </polygon>
    );
  if (form === 'mechanical')
    return (
      <rect x="-3.5" y="-3.5" width="7" height="7" fill={color} rx="3.5">
        {motionEl}
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.8s" repeatCount="indefinite" additive="sum" />
      </rect>
    );
  if (form === 'electrical')
    return (
      <path d="M-2,-5 L2,-1 L-1,0 L2,5" stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round">
        {motionEl}
      </path>
    );
  if (form === 'sound')
    return (
      <path d="M-2,-4 Q3,0 -2,4" stroke={color} strokeWidth="1.8" fill="none">
        {motionEl}
      </path>
    );
  return (
    <circle r={form === 'thermal' ? 3.2 : 2.8} fill={color} style={{ filter: `drop-shadow(0 0 4px ${color})` }}>
      {motionEl}
      {form === 'thermal' && <animate attributeName="r" values="2.2;3.8;2.2" dur="0.7s" repeatCount="indefinite" />}
    </circle>
  );
}

function NodeView({ n }: { n: Node }) {
  const color = n.form ? ENERGY[n.form].color : '#22e6ff';
  const stroke = n.bad ? '#f87171' : n.recovered ? '#4ade80' : n.kind === 'device' ? '#22e6ff' : color;
  const Icon = n.deviceId ? ICONS[DEVICES[n.deviceId]?.icon ?? 'zap'] : null;
  const x = n.x - n.w / 2;
  const y = n.y - n.h / 2;
  const isMech = n.form === 'mechanical' && n.kind === 'output';
  return (
    <g>
      {n.recovered && (
        <rect x={x - 4} y={y - 4} width={n.w + 8} height={n.h + 8} rx={(n.h + 8) / 2} fill="none" stroke="#4ade80" strokeOpacity="0.5">
          <animate attributeName="stroke-opacity" values="0.7;0.1;0.7" dur="1.6s" repeatCount="indefinite" />
        </rect>
      )}
      <rect x={x} y={y} width={n.w} height={n.h} rx={n.h / 2} fill={n.kind === 'device' ? '#123b33' : '#0b2621'} stroke={stroke} strokeWidth={n.kind === 'device' ? 1.8 : 1.4} strokeOpacity={0.85} />
      {n.kind === 'device' && Icon && (
        <g transform={`translate(${x + 12}, ${n.y - 11})`}>
          <g className={n.deviceId === 'motor' || n.deviceId === 'generator' ? 'animate-spin-slow' : ''} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <Icon width={22} height={22} color={n.bad ? '#f87171' : '#22e6ff'} />
          </g>
        </g>
      )}
      {isMech && (
        <g transform={`translate(${x + 8}, ${n.y - 9})`}>
          <g className="animate-spin-slow" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <ICONS.cog width={18} height={18} color={color} />
          </g>
        </g>
      )}
      {n.form === 'sound' && n.kind === 'output' && (
        <g>
          {[0, 0.5, 1].map((d) => (
            <circle key={d} cx={x + 14} cy={n.y} r="4" fill="none" stroke={color}>
              <animate attributeName="r" values="3;16" dur="1.5s" begin={`${d}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.9;0" dur="1.5s" begin={`${d}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
      )}
      <text
        x={n.kind === 'device' ? n.x + 12 : n.x}
        y={n.y - (n.sub ? 3 : -4)}
        textAnchor="middle"
        fill="#f1f5f9"
        fontSize={n.w < 100 ? 10 : 12}
        fontWeight={600}
        fontFamily="Fredoka, sans-serif"
      >
        {n.label.length > 24 ? n.label.slice(0, 22) + '…' : n.label}
      </text>
      {n.sub && (
        <text x={n.kind === 'device' ? n.x + 12 : n.x} y={n.y + 13} textAnchor="middle" fill={n.bad ? '#fca5a5' : color} fontSize={n.w < 100 ? 10 : 11} fontFamily="'JetBrains Mono', monospace">
          {n.sub}
        </text>
      )}
    </g>
  );
}

export function EnergyFlowDiagram({ input, result, pendingDeviceIds = [], running = false, runKey = 0 }: Props) {
  const [view, setView] = useState<'animated' | 'simple'>('animated');
  const { nodes, edges, H, total } = useMemo(() => layout(input, result, pendingDeviceIds), [input, result, pendingDeviceIds]);

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="label flex items-center gap-2">
          <Sparkles size={13} className="text-cyan-300" /> Energy Flow
        </p>
        <div className="flex rounded-2xl border border-white/10 bg-white/5 p-0.5 text-xs" role="tablist" aria-label="Diagram view">
          {(['animated', 'simple'] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={`rounded-xl px-2.5 py-1 capitalize transition ${view === v ? 'bg-cyan-glow/20 text-cyan-100' : 'text-slate-400 hover:text-white'}`}
            >
              {v === 'animated' ? 'Animated' : 'Simple diagram'}
            </button>
          ))}
        </div>
      </div>

      {view === 'animated' ? (
        <div className="relative flex-1 overflow-hidden rounded-3xl border border-white/5 bg-lab-950/60 grid-bg">
          <svg key={runKey} viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full max-w-[520px]" role="img" aria-label="Animated energy flow diagram">
            {edges.map((e) => {
              const d = edgePath(e);
              const color = e.bad ? '#f87171' : ENERGY[e.form].color;
              const width = 2 + 14 * Math.min(1, e.joules / total);
              const n = Math.max(1, Math.round(e.joules / 10));
              const flowing = !!result && !e.bad && e.joules > 0;
              return (
                <g key={e.id}>
                  <motion.path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeOpacity={0.22}
                    strokeWidth={width}
                    strokeLinecap="round"
                    initial={{ opacity: result ? 0 : 1 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: result ? e.delay : 0 }}
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth={1.2}
                    strokeDasharray={e.form === 'electrical' ? '6 6' : e.bad ? '4 6' : '2 10'}
                    className={flowing || running ? 'animate-dash' : ''}
                    opacity={0.8}
                  />
                  {flowing &&
                    Array.from({ length: n }).map((_, i) => (
                      <Particle key={i} form={e.form} path={d} i={i} n={n} dur={e.form === 'electrical' ? 1.1 : e.form === 'thermal' ? 2.4 : 1.8} />
                    ))}
                  {!result && running && <Particle form={e.form} path={d} i={0} n={1} dur={0.8} />}
                </g>
              );
            })}
            {nodes.map((n) => (
              <NodeView key={n.id} n={n} />
            ))}
          </svg>
          {!result && !running && pendingDeviceIds.length === 0 && (
            <p className="absolute inset-x-0 bottom-6 text-center text-sm text-slate-400">Select a device to connect it to the energy source.</p>
          )}
        </div>
      ) : (
        <SimpleDiagram input={input} result={result} pendingDeviceIds={pendingDeviceIds} />
      )}

      {result && <EnergyBars result={result} />}
    </div>
  );
}

/** Plain box-and-arrow version of the same data (great for explaining). */
function SimpleDiagram({ input, result, pendingDeviceIds }: { input: EnergyPacket; result: ExperimentResult | null; pendingDeviceIds: string[] }) {
  const ids = result ? result.stages.map((s) => s.deviceId) : pendingDeviceIds;
  const box = (form: EnergyForm, j: number | undefined, label: string, extra = '') => (
    <div className={`rounded-3xl border px-4 py-2 text-center ${ENERGY[form].border} ${ENERGY[form].bg} ${extra}`}>
      {j !== undefined && <p className={`font-mono text-sm font-bold ${ENERGY[form].text}`}>{fmtJ(j)}</p>}
      <p className="text-xs uppercase tracking-wider text-slate-200">{label}</p>
    </div>
  );
  return (
    <div className="flex flex-1 flex-col items-center gap-2 rounded-3xl border border-white/5 bg-lab-950/60 p-4">
      {box(input.form, input.joules, ENERGY[input.form].label)}
      {ids.map((id, i) => {
        const st = result?.stages[i];
        const d = DEVICES[id];
        const Icon = ICONS[d.icon];
        const isLast = i === ids.length - 1;
        const wastes = st && !st.incompatible ? st.outputs.filter((o) => !o.carried) : [];
        return (
          <Fragment key={i}>
            <ArrowDown className="text-slate-500" size={18} />
            {st?.externalIn && <p className="text-xs text-energy-electrical">+ {fmtJ(st.externalIn.joules)} extra electrical work supplied</p>}
            <div className={`flex items-center gap-2 rounded-3xl border px-4 py-2 ${st?.incompatible ? 'border-red-400/50 bg-red-500/10' : 'border-cyan-glow/40 bg-cyan-glow/5'}`}>
              <Icon size={18} className={st?.incompatible ? 'text-red-300' : 'text-cyan-300'} />
              <span className="text-sm font-semibold text-white">{d.name.toUpperCase()}</span>
            </div>
            {st?.incompatible && <p className="max-w-xs text-center text-xs text-red-300">{st.incompatible}</p>}
            {!isLast && wastes.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
                <GitBranch size={14} /> side losses:
                {wastes.map((w, k) => (
                  <span key={k} className={ENERGY[w.form].text}>
                    {fmtJ(w.joules)} {ENERGY[w.form].short.toLowerCase()}
                  </span>
                ))}
              </div>
            )}
          </Fragment>
        );
      })}
      {result && (
        <>
          <div className="flex gap-6 text-slate-500">
            <span>↙</span>
            <span>↓</span>
            <span>↘</span>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {result.finalPackets
              .filter((p) => p.stage === (result.stages.findIndex((s) => s.incompatible) >= 0 ? result.stages.findIndex((s) => s.incompatible) : result.stages.length - 1) || p.role === 'unconverted')
              .map((p, k) => (
                <div key={k}>{box(p.form, p.joules, `${ENERGY[p.form].short}${p.role === 'recovered' ? ' ✓' : ''}`, p.role === 'recovered' ? 'ring-2 ring-emerald-400/60' : '')}</div>
              ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Stacked bar: where every joule ended up. */
export function EnergyBars({ result }: { result: ExperimentResult }) {
  return (
    <div className="mt-3">
      <div className="mb-1.5 flex items-center justify-between">
        <p className="label">Energy accounting</p>
        <p className={`font-mono text-[11px] ${result.balanced ? 'text-emerald-300' : 'text-red-300'}`}>
          {fmtJ(result.totalInputJ)} in = {fmtJ(result.finalPackets.reduce((a, p) => a + p.joules, 0))} out {result.balanced ? '✓ conserved' : '✕'}
        </p>
      </div>
      <div className="flex h-5 w-full overflow-hidden rounded-full ring-1 ring-white/10">
        {result.finalPackets.map((p, i) => (
          <motion.div
            key={i}
            title={`${fmtJ(p.joules)} ${ENERGY[p.form].short} — ${p.destination}`}
            className="h-full"
            style={{ background: ENERGY[p.form].color, opacity: p.role === 'recovered' ? 1 : 0.55 }}
            initial={{ width: 0 }}
            animate={{ width: `${(p.joules / result.totalInputJ) * 100}%` }}
            transition={{ duration: 0.8, delay: 0.2 + i * 0.1 }}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {result.finalPackets.map((p, i) => (
          <span key={i} className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <span className="h-2 w-2 rounded-full" style={{ background: ENERGY[p.form].color }} />
            <span className="font-mono text-slate-200">{fmtJ(p.joules)}</span> {ENERGY[p.form].short.toLowerCase()} · {p.destination}
          </span>
        ))}
      </div>
    </div>
  );
}
