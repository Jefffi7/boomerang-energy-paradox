import { memo } from 'react';

// ─────────────────────────────────────────────────────────────
//  The Overgrown Lab backdrop: light shafts through a canopy,
//  hanging vines along the top, and leafy corners with flowers.
//  Pure SVG/CSS, fixed behind everything, never interactive.
// ─────────────────────────────────────────────────────────────

const LEAF = 'M0,0 C10,-14 34,-16 48,0 C34,16 10,14 0,0 Z';

/** Deterministic pseudo-random so the jungle looks the same on every render. */
const rand = (i: number) => {
  const x = Math.sin(i * 999.13) * 10000;
  return x - Math.floor(x);
};

function Vine({ x, len, i }: { x: number; len: number; i: number }) {
  const leaves = Array.from({ length: Math.floor(len / 26) });
  const bend = (rand(i) - 0.5) * 30;
  const d = `M${x},-5 C${x + bend},${len * 0.3} ${x - bend},${len * 0.65} ${x + bend * 0.4},${len}`;
  return (
    <g className="origin-top animate-sway" style={{ animationDelay: `${-i * 0.9}s`, transformBox: 'fill-box', transformOrigin: 'top center' }}>
      <path d={d} stroke="#1f5a3c" strokeWidth="3" fill="none" strokeLinecap="round" />
      {leaves.map((_, k) => {
        const t = (k + 1) / (leaves.length + 1);
        const y = t * len;
        const lx = x + Math.sin(t * Math.PI) * bend * 0.5;
        const side = k % 2 ? 1 : -1;
        return (
          <path
            key={k}
            d={LEAF}
            transform={`translate(${lx},${y}) rotate(${side > 0 ? 25 : 155}) scale(${0.35 + rand(i * 7 + k) * 0.25})`}
            fill={k % 3 === 0 ? '#3f9c5a' : '#2b7a48'}
            stroke="#5fd08a"
            strokeOpacity="0.25"
            strokeWidth="1"
          />
        );
      })}
    </g>
  );
}

function Cluster({ flip = false }: { flip?: boolean }) {
  const leaves = [
    { r: -70, s: 3.2, x: 10, y: 260, c: '#14432f' },
    { r: -45, s: 3.6, x: 0, y: 300, c: '#1b5a3c' },
    { r: -20, s: 3.0, x: 30, y: 310, c: '#226b47' },
    { r: -95, s: 2.6, x: 60, y: 300, c: '#174d35' },
    { r: -55, s: 2.2, x: 90, y: 320, c: '#2d8150' },
    { r: -10, s: 2.4, x: 70, y: 330, c: '#1d6040' },
  ];
  return (
    <svg viewBox="0 0 260 340" className={`h-full w-full ${flip ? '-scale-x-100' : ''}`} aria-hidden>
      {leaves.map((l, i) => (
        <g key={i} transform={`translate(${l.x},${l.y}) rotate(${l.r}) scale(${l.s})`}>
          <path d={LEAF} fill={l.c} />
          <path d="M2,0 L44,0" stroke="#7be0a0" strokeOpacity="0.18" strokeWidth="0.6" />
        </g>
      ))}
      {[
        { x: 120, y: 250 },
        { x: 70, y: 210 },
        { x: 160, y: 300 },
      ].map((f, i) => (
        <g key={i} transform={`translate(${f.x},${f.y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-7" rx="4.5" ry="8" fill="#e8559a" opacity="0.85" transform={`rotate(${a})`} />
          ))}
          <circle r="3.5" fill="#ffd84d" />
        </g>
      ))}
    </svg>
  );
}

export const JungleBackdrop = memo(function JungleBackdrop() {
  const vines = Array.from({ length: 14 }, (_, i) => ({ x: 40 + i * 110 + rand(i) * 60, len: 60 + rand(i + 3) * 170 }));
  return (
    <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden" aria-hidden>
      {/* light shafts */}
      {[18, 46, 72].map((left, i) => (
        <div
          key={left}
          className="absolute -top-20 h-[130vh] w-40 animate-shaft bg-gradient-to-b from-emerald-200/25 via-teal-200/5 to-transparent blur-2xl"
          style={{ left: `${left}%`, transform: `rotate(${18 - i * 6}deg)`, animationDelay: `${-i * 3}s` }}
        />
      ))}
      {/* canopy + vines */}
      <svg className="absolute inset-x-0 top-0 h-[260px] w-full" viewBox="0 0 1600 260" preserveAspectRatio="xMidYMin slice">
        <path d="M0,0 H1600 V38 C1500,70 1420,30 1320,58 C1220,86 1150,40 1040,62 C930,84 860,36 760,60 C660,84 580,40 470,64 C360,88 300,42 190,66 C110,84 50,56 0,70 Z" fill="#0b2a1f" />
        <path d="M0,0 H1600 V22 C1480,44 1400,14 1290,36 C1180,58 1110,20 1000,40 C890,60 820,18 720,38 C620,58 540,22 430,42 C320,62 250,24 150,44 C90,56 40,40 0,48 Z" fill="#123b2c" />
        {vines.map((v, i) => (
          <Vine key={i} x={v.x} len={v.len} i={i} />
        ))}
      </svg>
      {/* leafy corners */}
      <div className="absolute -bottom-6 -left-10 h-[260px] w-[200px] opacity-90 sm:h-[340px] sm:w-[260px]">
        <Cluster />
      </div>
      <div className="absolute -bottom-6 -right-10 h-[260px] w-[200px] opacity-90 sm:h-[340px] sm:w-[260px]">
        <Cluster flip />
      </div>
      {/* vignette for readability */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(2,10,8,0.65)_100%)]" />
    </div>
  );
});
