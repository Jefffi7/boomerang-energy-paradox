import type { GameProgress } from '../types';

const KEY = 'undo-energy-paradox:progress';
const SOUND_KEY = 'undo-energy-paradox:sound';

export const freshProgress = (): GameProgress => ({
  version: 1,
  player: null,
  points: 0,
  bestScore: 0,
  unlockedLevel: 1,
  completed: [],
  earned: [],
  achievements: [],
  results: {},
  quiz: {},
  attempts: {},
  stars: {},
  lastWattson: '',
  runs: 0,
});

export function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshProgress();
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    if (parsed.version !== 1) return freshProgress();
    return { ...freshProgress(), ...parsed };
  } catch {
    return freshProgress();
  }
}

export function saveProgress(p: GameProgress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage full or blocked — the game keeps working in memory */
  }
}

export function clearProgress() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export const loadSound = () => {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
};
export const saveSound = (on: boolean) => {
  try {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
};
