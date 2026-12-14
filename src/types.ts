// ─────────────────────────────────────────────────────────────
//  Core type definitions for UNDO – The Energy Paradox
// ─────────────────────────────────────────────────────────────

export type EnergyForm = 'light' | 'electrical' | 'mechanical' | 'thermal' | 'chemical' | 'sound';

export type IconKey =
  | 'sun'
  | 'lightbulb'
  | 'cog'
  | 'flame'
  | 'zap'
  | 'factory'
  | 'atom'
  | 'snowflake'
  | 'batteryCharging'
  | 'battery'
  | 'box';

/** Physical context the simulation runs in (used by heat engines). */
export interface SimContext {
  /** Hot reservoir temperature in kelvin. */
  hotK: number;
  /** Cold reservoir (surroundings) temperature in kelvin. */
  coldK: number;
}

/** One output channel of a device, as a fraction of the energy the device receives. */
export interface OutputSpec {
  form: EnergyForm;
  fraction: number;
  /** Where this energy ends up, e.g. "Transferred to surroundings". */
  destination: string;
  /** The device's main product: the stream passed on to the next device in a chain. */
  carried?: boolean;
}

export interface Device {
  id: string;
  name: string;
  icon: IconKey;
  description: string;
  /** Energy forms this device can take in. */
  accepts: EnergyForm[];
  /** Conversion rule. Fractions must sum to 1 so energy is always conserved. */
  convert: (ctx: SimContext) => OutputSpec[];
  /** Some devices (e.g. cooling systems) need extra work from outside to operate. */
  externalWork?: { form: EnergyForm; fractionOfInput: number; label: string };
  /** One-line physics principle shown in results. */
  principle: string;
  /** Whether the device is theoretical / idealised. */
  theoretical?: boolean;
}

export interface EnergyPacket {
  form: EnergyForm;
  joules: number;
  destination?: string;
}

/** Result of one device in a run. */
export interface StageResult {
  deviceId: string;
  inputForm: EnergyForm;
  inputJ: number;
  externalIn?: EnergyPacket & { label: string };
  outputs: (EnergyPacket & { carried: boolean })[];
  /** If set, the device could not accept the incoming energy form. */
  incompatible?: string;
}

/** Full, dynamically computed result of an experiment run. */
export interface ExperimentResult {
  input: EnergyPacket;
  target: EnergyForm;
  stages: StageResult[];
  /** Everything that finally exists inside the simulation boundary after the run. */
  finalPackets: (EnergyPacket & { role: 'recovered' | 'transferred' | 'unconverted'; stage: number })[];
  totalInputJ: number;
  recoveredJ: number;
  transferredJ: number;
  unconvertedJ: number;
  efficiency: number; // 0–100
  balanced: boolean;
  deviceIds: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Experiment {
  id: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Medium-Hard' | 'Hard' | 'Extreme';
  tagline: string;
  original: {
    device: string;
    icon: IconKey;
    from: EnergyForm;
    to: EnergyForm;
    story: string;
  };
  mission: string;
  input: EnergyPacket;
  target: EnergyForm;
  deviceIds: string[];
  /** Single-device levels have one designed correct answer. */
  correctDeviceId?: string;
  mode: 'single' | 'chain';
  reward: number;
  equation: string;
  explanation: string;
  keyIdea: string;
  wattson: {
    intro: string;
    hint: string;
    success: string;
    wrong: Record<string, string>;
  };
  detective: QuizQuestion;
  quiz: QuizQuestion[];
}

export interface LevelRecord {
  efficiency: number;
  recoveredJ: number;
  transferredJ: number;
  totalInputJ: number;
  deviceIds: string[];
}

export interface Player {
  name: string;
  avatar: string;
}

export interface GameProgress {
  version: 1;
  player: Player | null;
  points: number;
  bestScore: number;
  unlockedLevel: number;
  completed: number[];
  /** One-time reward keys, so replaying a level never farms points. */
  earned: string[];
  achievements: string[];
  results: Record<number, LevelRecord>;
  quiz: Record<number, { firstTryCorrect: number; total: number }>;
  attempts: Record<number, number>;
  /** Best star rating (0–3) earned per level. */
  stars: Record<number, number>;
  lastWattson: string;
  runs: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: 'sparkles' | 'rotate' | 'search' | 'flame' | 'battery' | 'crown';
}

export type WattsonMood = 'idle' | 'happy' | 'sad' | 'thinking' | 'shocked';
