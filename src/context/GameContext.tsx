import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ACHIEVEMENTS, evaluateAchievements } from '../data/achievements';
import { TOTAL_LEVELS, getExperiment } from '../data/experiments';
import { clearProgress, freshProgress, loadProgress, loadSound, saveProgress, saveSound } from '../lib/storage';
import { play, setSoundEnabled } from '../lib/sound';
import type { GameProgress, LevelRecord, Player, WattsonMood } from '../types';

export interface Toast {
  id: number;
  kind: 'points' | 'achievement' | 'info';
  title: string;
  detail?: string;
}

export interface LogEntry {
  id: number;
  kind: 'wattson' | 'reward' | 'system';
  text: string;
}

interface GameApi {
  log: LogEntry[];
  pushLog: (kind: LogEntry['kind'], text: string) => void;
  progress: GameProgress;
  wattson: { message: string; mood: WattsonMood };
  say: (message: string, mood?: WattsonMood) => void;
  startNewGame: (player: Player) => void;
  updatePlayer: (player: Player) => void;
  /** Awards points once per unique key. Returns true if newly awarded. */
  award: (key: string, points: number, label: string) => boolean;
  recordAttempt: (levelId: number) => void;
  recordResult: (levelId: number, record: LevelRecord) => void;
  recordQuiz: (levelId: number, firstTryCorrect: number, total: number) => void;
  completeLevel: (levelId: number) => void;
  recordStars: (levelId: number, stars: number) => void;
  unlockAchievement: (id: string) => void;
  newRun: () => void;
  resetAll: () => void;
  sound: boolean;
  toggleSound: () => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
}

const Ctx = createContext<GameApi | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<GameProgress>(loadProgress);
  const ref = useRef(progress);
  const [wattson, setWattson] = useState<{ message: string; mood: WattsonMood }>({
    message: progress.lastWattson || '',
    mood: 'idle',
  });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [sound, setSound] = useState(loadSound);
  const toastId = useRef(0);
  const [log, setLog] = useState<LogEntry[]>([]);
  const logId = useRef(0);
  const pushLog = useCallback((kind: LogEntry['kind'], text: string) => {
    setLog((l) => (l[l.length - 1]?.text === text ? l : [...l.slice(-19), { id: ++logId.current, kind, text }]));
  }, []);

  useEffect(() => setSoundEnabled(sound), [sound]);

  const pushToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = ++toastId.current;
    setToasts((ts) => [...ts.slice(-3), { ...t, id }]);
    window.setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 3800);
  }, []);

  /**
   * Single write path for progress: applies the change synchronously,
   * re-evaluates achievements, persists to LocalStorage and fires toasts.
   */
  const update = useCallback(
    (fn: (p: GameProgress) => GameProgress, extraAchievements: string[] = []) => {
      const prev = ref.current;
      let next = fn(prev);
      const ach = evaluateAchievements(next, extraAchievements);
      const fresh = ach.filter((a) => !prev.achievements.includes(a));
      next = { ...next, achievements: ach, bestScore: Math.max(next.bestScore, next.points) };
      ref.current = next;
      setProgress(next);
      saveProgress(next);
      fresh.forEach((id) => {
        const a = ACHIEVEMENTS.find((x) => x.id === id);
        if (a) {
          setLog((l) => [...l.slice(-19), { id: ++logId.current, kind: 'system', text: `Achievement unlocked: ${a.title}!` }]);
          play('achievement');
          pushToast({ kind: 'achievement', title: `Achievement unlocked: ${a.title}`, detail: a.description });
        }
      });
    },
    [pushToast],
  );

  const say = useCallback(
    (message: string, mood: WattsonMood = 'idle') => {
      setWattson({ message, mood });
      pushLog('wattson', message);
      if (ref.current.player) update((p) => ({ ...p, lastWattson: message }));
    },
    [update, pushLog],
  );

  const startNewGame = useCallback(
    (player: Player) => {
      const best = ref.current.bestScore;
      update(() => ({ ...freshProgress(), player, bestScore: best }));
    },
    [update],
  );

  const updatePlayer = useCallback((player: Player) => update((p) => ({ ...p, player })), [update]);

  const award = useCallback(
    (key: string, points: number, label: string) => {
      if (ref.current.earned.includes(key)) return false;
      update((p) => ({ ...p, points: p.points + points, earned: [...p.earned, key] }));
      play('points');
      pushToast({ kind: 'points', title: `+${points} Recovery Points`, detail: label });
      pushLog('reward', `${label}: +${points} RP`);
      return true;
    },
    [update, pushToast, pushLog],
  );

  const recordAttempt = useCallback(
    (levelId: number) => update((p) => ({ ...p, attempts: { ...p.attempts, [levelId]: (p.attempts[levelId] ?? 0) + 1 } })),
    [update],
  );

  const recordResult = useCallback(
    (levelId: number, record: LevelRecord) =>
      update((p) => {
        const old = p.results[levelId];
        // Keep the best recovery achieved for this level.
        if (old && old.efficiency >= record.efficiency) return p;
        return { ...p, results: { ...p.results, [levelId]: record } };
      }),
    [update],
  );

  const recordQuiz = useCallback(
    (levelId: number, firstTryCorrect: number, total: number) =>
      update((p) => {
        const old = p.quiz[levelId];
        if (old && old.firstTryCorrect >= firstTryCorrect) return p;
        return { ...p, quiz: { ...p.quiz, [levelId]: { firstTryCorrect, total } } };
      }),
    [update],
  );

  const completeLevel = useCallback(
    (levelId: number) => {
      const exp = getExperiment(levelId);
      update((p) => ({
        ...p,
        completed: p.completed.includes(levelId) ? p.completed : [...p.completed, levelId].sort(),
        unlockedLevel: Math.min(TOTAL_LEVELS, Math.max(p.unlockedLevel, levelId + 1)),
      }));
      if (exp) award(`L${levelId}:complete`, exp.reward, `Completed: ${exp.title}`);
    },
    [update, award],
  );

  const recordStars = useCallback(
    (levelId: number, stars: number) =>
      update((p) => ((p.stars?.[levelId] ?? 0) >= stars ? p : { ...p, stars: { ...p.stars, [levelId]: stars } })),
    [update],
  );

  const unlockAchievement = useCallback((id: string) => update((p) => p, [id]), [update]);

  const newRun = useCallback(() => {
    update((p) => ({
      ...freshProgress(),
      player: p.player,
      bestScore: p.bestScore,
      achievements: p.achievements,
      runs: p.runs + 1,
      lastWattson: p.lastWattson,
    }));
  }, [update]);

  const resetAll = useCallback(() => {
    clearProgress();
    const f = freshProgress();
    ref.current = f;
    setProgress(f);
    setWattson({ message: '', mood: 'idle' });
  }, []);

  const toggleSound = useCallback(() => {
    setSound((s) => {
      saveSound(!s);
      setSoundEnabled(!s);
      if (!s) play('click');
      return !s;
    });
  }, []);

  const dismissToast = useCallback((id: number) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);

  const api = useMemo<GameApi>(
    () => ({
      log,
      pushLog,
      progress,
      wattson,
      say,
      startNewGame,
      updatePlayer,
      award,
      recordAttempt,
      recordResult,
      recordQuiz,
      completeLevel,
      recordStars,
      unlockAchievement,
      newRun,
      resetAll,
      sound,
      toggleSound,
      toasts,
      dismissToast,
    }),
    [log, pushLog, progress, wattson, say, startNewGame, updatePlayer, award, recordAttempt, recordResult, recordQuiz, completeLevel, recordStars, unlockAchievement, newRun, resetAll, sound, toggleSound, toasts, dismissToast],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useGame() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useGame must be used inside GameProvider');
  return c;
}
