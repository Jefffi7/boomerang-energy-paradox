import type { Achievement, GameProgress } from '../types';

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-spark', title: 'First Spark', description: 'Complete your first experiment.', icon: 'sparkles' },
  { id: 'reverse-engineer', title: 'Reverse Engineer', description: 'Complete three experiments.', icon: 'rotate' },
  { id: 'energy-detective', title: 'Energy Detective', description: 'Correctly identify where dissipated energy went.', icon: 'search' },
  { id: 'heat-hunter', title: 'Heat Hunter', description: 'Complete The Heat Trap.', icon: 'flame' },
  { id: 'battery-expert', title: 'Battery Expert', description: 'Complete The Battery Mystery.', icon: 'battery' },
  { id: 'master-of-reality', title: 'Master of Reality', description: 'Face the Perfect Return and learn why it fails.', icon: 'crown' },
];

/** Rules deciding which achievements a progress state has earned (checked after every change). */
export function evaluateAchievements(p: GameProgress, extra: string[] = []): string[] {
  const got = new Set(p.achievements);
  if (p.completed.length >= 1) got.add('first-spark');
  if (p.completed.length >= 3) got.add('reverse-engineer');
  if (p.completed.includes(3)) got.add('heat-hunter');
  if (p.completed.includes(4)) got.add('battery-expert');
  if (p.completed.includes(5)) got.add('master-of-reality');
  extra.forEach((a) => got.add(a));
  return ACHIEVEMENTS.map((a) => a.id).filter((id) => got.has(id));
}
