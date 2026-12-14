// Tiny Web Audio synth for subtle UI sound effects (no audio files needed).

let ctx: AudioContext | null = null;
let enabled = true;

export const setSoundEnabled = (on: boolean) => {
  enabled = on;
};

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.06, slideTo?: number) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + start;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export type Sfx = 'click' | 'select' | 'run' | 'success' | 'fail' | 'achievement' | 'points';

export function play(s: Sfx) {
  if (!enabled) return;
  try {
    switch (s) {
      case 'click':
        tone(660, 0, 0.06, 'triangle', 0.04);
        break;
      case 'select':
        tone(520, 0, 0.08, 'sine', 0.05);
        tone(780, 0.05, 0.08, 'sine', 0.04);
        break;
      case 'run':
        tone(120, 0, 0.9, 'sawtooth', 0.025, 900);
        break;
      case 'success':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle', 0.05));
        break;
      case 'fail':
        tone(300, 0, 0.25, 'square', 0.03, 150);
        tone(200, 0.2, 0.35, 'square', 0.03, 90);
        break;
      case 'achievement':
        [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.3, 'sine', 0.05));
        break;
      case 'points':
        tone(880, 0, 0.08, 'sine', 0.04);
        tone(1320, 0.06, 0.1, 'sine', 0.04);
        break;
    }
  } catch {
    /* audio unavailable */
  }
}
