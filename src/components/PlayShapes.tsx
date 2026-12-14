import { memo } from 'react';

// ─────────────────────────────────────────────────────────────
//  Floating confetti shapes: rings, stars, triangles, squiggles.
//  Purely decorative, fixed behind the content.
// ─────────────────────────────────────────────────────────────

type Kind = 'ring' | 'dot' | 'tri' | 'star' | 'squiggle' | 'plus' | 'half' | 'zigzag' | 'donut';

const SHAPES: { k: Kind; x: number; y: number; s: number; c: string; d: number; r: number }[] = [
  { k: 'ring', x: 6, y: 18, s: 46, c: '#67e8f9', d: 0, r: 0 },
  { k: 'star', x: 92, y: 14, s: 34, c: '#ffcc4d', d: 1.2, r: 12 },
  { k: 'tri', x: 85, y: 44, s: 38, c: '#e8559a', d: 2.1, r: -14 },
  { k: 'squiggle', x: 4, y: 52, s: 70, c: '#a3e635', d: 0.6, r: 8 },
  { k: 'plus', x: 18, y: 84, s: 28, c: '#ff9f2e', d: 1.7, r: 20 },
  { k: 'dot', x: 74, y: 82, s: 18, c: '#c4b5fd', d: 0.3, r: 0 },
  { k: 'half', x: 95, y: 70, s: 44, c: '#67e8f9', d: 2.6, r: -30 },
  { k: 'zigzag', x: 46, y: 94, s: 70, c: '#ffcc4d', d: 1.1, r: -6 },
  { k: 'donut', x: 30, y: 8, s: 30, c: '#e8559a', d: 2.9, r: 0 },
  { k: 'star', x: 12, y: 34, s: 20, c: '#fff3c2', d: 3.3, r: -10 },
  { k: 'tri', x: 60, y: 6, s: 24, c: '#a3e635', d: 0.9, r: 24 },
  { k: 'dot', x: 52, y: 60, s: 12, c: '#ffcc4d', d: 1.5, r: 0 },
  { k: 'ring', x: 70, y: 30, s: 22, c: '#c4b5fd', d: 2.3, r: 0 },
  { k: 'plus', x: 40, y: 40, s: 18, c: '#67e8f9', d: 3.7, r: 0 },
];

function Shape({ k, c }: { k: Kind; c: string }) {
  const sw = 10;
  switch (k) {
    case 'ring':
      return <circle cx="50" cy="50" r="38" fill="none" stroke={c} strokeWidth={sw} />;
    case 'dot':
      return <circle cx="50" cy="50" r="46" fill={c} />;
    case 'donut':
      return <circle cx="50" cy="50" r="32" fill="none" stroke={c} strokeWidth={22} />;
    case 'tri':
      return <path d="M50 12 L88 82 L12 82 Z" fill="none" stroke={c} strokeWidth={sw} strokeLinejoin="round" />;
    case 'star':
      return <path d="M50 4 L61 37 L96 38 L68 59 L78 93 L50 73 L22 93 L32 59 L4 38 L39 37 Z" fill={c} strokeLinejoin="round" />;
    case 'plus':
      return <path d="M50 12 V88 M12 50 H88" stroke={c} strokeWidth={18} strokeLinecap="round" />;
    case 'half':
      return <path d="M10 60 A40 40 0 0 1 90 60 Z" fill={c} />;
    case 'squiggle':
      return <path d="M5 50 Q17 25 29 50 T53 50 T77 50 T101 50" fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" transform="scale(0.95)" />;
    case 'zigzag':
      return <path d="M5 60 L20 40 L35 60 L50 40 L65 60 L80 40 L95 60" fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />;
  }
}

export const PlayShapes = memo(function PlayShapes() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      {SHAPES.map((sh, i) => (
        <svg
          key={i}
          viewBox="0 0 100 100"
          width={sh.s}
          height={sh.s}
          className="absolute animate-bob opacity-40"
          style={{ left: `${sh.x}%`, top: `${sh.y}%`, animationDelay: `${-sh.d}s`, animationDuration: `${6 + (i % 5)}s`, ['--r' as string]: `${sh.r}deg` }}
        >
          <Shape k={sh.k} c={sh.c} />
        </svg>
      ))}
    </div>
  );
});
