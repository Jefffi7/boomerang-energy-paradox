import type { Device, SimContext } from '../types';

// ─────────────────────────────────────────────────────────────
//  DEVICE LIBRARY
//  Every device converts the energy it receives into a set of
//  outputs whose fractions sum to exactly 1 — energy is always
//  conserved. All numbers are ILLUSTRATIVE simulation values,
//  not specifications of real devices.
// ─────────────────────────────────────────────────────────────

/** Default lab conditions: 500 K hot source, 300 K surroundings. */
export const DEFAULT_CTX: SimContext = { hotK: 500, coldK: 300 };

/** Carnot limit: the maximum fraction of heat any cyclic engine can turn into work. */
export const carnotLimit = (ctx: SimContext) => Math.max(0, 1 - ctx.coldK / ctx.hotK);

/** Our simulated real heat engine reaches 75% of the Carnot limit (30% at default conditions). */
export const REAL_ENGINE_FACTOR = 0.75;

const SURR = 'Transferred to surroundings';

export const DEVICES: Record<string, Device> = {
  led: {
    id: 'led',
    name: 'LED Bulb',
    icon: 'lightbulb',
    description: 'A semiconductor that emits light when current flows through it.',
    accepts: ['electrical'],
    convert: () => [
      { form: 'light', fraction: 0.8, destination: 'Emitted as light', carried: true },
      { form: 'thermal', fraction: 0.2, destination: SURR },
    ],
    principle: 'Electrons recombine in the semiconductor and release photons; some energy warms the chip.',
  },
  motor: {
    id: 'motor',
    name: 'Electric Motor',
    icon: 'cog',
    description: 'Uses magnetic forces from a current to spin a shaft.',
    accepts: ['electrical'],
    convert: () => [
      { form: 'mechanical', fraction: 0.85, destination: 'Shaft rotation', carried: true },
      { form: 'thermal', fraction: 0.12, destination: SURR },
      { form: 'sound', fraction: 0.03, destination: SURR },
    ],
    principle: 'Current in a magnetic field produces a force that turns the rotor.',
  },
  heater: {
    id: 'heater',
    name: 'Electric Heater',
    icon: 'flame',
    description: 'A resistive element that gets hot when current flows.',
    accepts: ['electrical'],
    convert: () => [
      { form: 'thermal', fraction: 0.97, destination: 'Warms the room', carried: true },
      { form: 'light', fraction: 0.03, destination: 'Faint red glow' },
    ],
    principle: 'Electrical resistance turns almost all electrical energy into thermal energy.',
  },
  generator: {
    id: 'generator',
    name: 'Electric Generator',
    icon: 'zap',
    description: 'Spinning coils in a magnetic field induce an electric current.',
    accepts: ['mechanical'],
    convert: () => [
      { form: 'electrical', fraction: 0.85, destination: 'Electric current', carried: true },
      { form: 'thermal', fraction: 0.1, destination: 'Friction & resistance → surroundings' },
      { form: 'sound', fraction: 0.05, destination: 'Hum & vibration → surroundings' },
    ],
    principle: 'Electromagnetic induction: a changing magnetic field drives current in a coil.',
  },
  heatEngine: {
    id: 'heatEngine',
    name: 'Heat Engine',
    icon: 'factory',
    description: 'A cyclic engine that uses heat flowing from hot to cold to do work.',
    accepts: ['thermal'],
    convert: (ctx) => {
      const eff = carnotLimit(ctx) * REAL_ENGINE_FACTOR;
      return [
        { form: 'mechanical', fraction: eff, destination: 'Useful work (piston motion)', carried: true },
        { form: 'thermal', fraction: 1 - eff, destination: 'Rejected to cold surroundings' },
      ];
    },
    principle: 'A cyclic heat engine must reject some heat to a colder reservoir (Second Law).',
  },
  carnot: {
    id: 'carnot',
    name: 'Ideal Carnot Engine',
    icon: 'atom',
    description: 'A theoretical, perfectly reversible engine — the best any heat engine can ever do.',
    accepts: ['thermal'],
    convert: (ctx) => {
      const eff = carnotLimit(ctx);
      return [
        { form: 'mechanical', fraction: eff, destination: 'Useful work (ideal limit)', carried: true },
        { form: 'thermal', fraction: 1 - eff, destination: 'Rejected to cold surroundings' },
      ];
    },
    principle: 'Carnot efficiency = 1 − T_cold / T_hot. Only reaches 100% if T_cold = 0 K, which is unreachable.',
    theoretical: true,
  },
  charger: {
    id: 'charger',
    name: 'Rechargeable Charging System',
    icon: 'batteryCharging',
    description: 'Drives current backwards through a rechargeable cell to rebuild its chemical store.',
    accepts: ['electrical'],
    convert: () => [
      { form: 'chemical', fraction: 0.9, destination: 'Stored in the battery', carried: true },
      { form: 'thermal', fraction: 0.1, destination: 'Internal resistance → surroundings' },
    ],
    principle: 'Reverse electrochemical reactions re-store energy, with resistive losses.',
  },
  solar: {
    id: 'solar',
    name: 'Solar Panel',
    icon: 'sun',
    description: 'Photovoltaic cells that turn light into electric current.',
    accepts: ['light'],
    convert: () => [
      { form: 'electrical', fraction: 0.2, destination: 'Electric current', carried: true },
      { form: 'thermal', fraction: 0.8, destination: 'Panel warms up → surroundings' },
    ],
    principle: 'Photons free electrons in a semiconductor; most absorbed light becomes heat.',
  },
  cooling: {
    id: 'cooling',
    name: 'Cooling System',
    icon: 'snowflake',
    description: 'A heat pump that moves heat out of the object — but it needs work to run.',
    accepts: ['thermal'],
    externalWork: { form: 'electrical', fractionOfInput: 0.4, label: 'Extra electrical work to run the pump' },
    convert: () => [
      {
        form: 'thermal',
        fraction: 1,
        destination: 'Pumped out into the surroundings',
        carried: true,
      },
    ],
    principle: 'Heat only flows from cold to hot if you supply work — and that work ends up as heat too.',
  },
};

export const getDevice = (id: string) => DEVICES[id];
