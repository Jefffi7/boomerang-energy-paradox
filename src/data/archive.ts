import type { EnergyForm } from '../types';

export interface ArchiveCard {
  id: string;
  title: string;
  summary: string;
  body: string[];
  example: string;
  /** Diagram: a little chain of energy forms / labels. */
  diagram: { label: string; form?: EnergyForm }[];
}

export const ARCHIVE: ArchiveCard[] = [
  {
    id: 'what',
    title: 'What is energy?',
    summary: 'The capacity to do work or cause change.',
    body: [
      'Energy is a measurable quantity that lets things move, heat up, light up or change.',
      'It is measured in joules (J). Lifting an apple about 1 metre takes roughly 1 J.',
    ],
    example: 'A moving car, a hot cup of tea and a charged phone all hold energy.',
    diagram: [{ label: 'Energy' }, { label: 'Work / Change' }],
  },
  {
    id: 'types',
    title: 'Types of energy',
    summary: 'Light, electrical, mechanical, thermal, chemical, sound and more.',
    body: [
      'Kinetic and potential (mechanical), thermal, chemical, electrical, light (radiant), sound and nuclear are common forms.',
      'In this game each form has its own colour so you can follow it through a device.',
    ],
    example: 'Food stores chemical energy; a guitar string releases sound energy.',
    diagram: [
      { label: 'Light', form: 'light' },
      { label: 'Electrical', form: 'electrical' },
      { label: 'Mechanical', form: 'mechanical' },
      { label: 'Thermal', form: 'thermal' },
      { label: 'Chemical', form: 'chemical' },
      { label: 'Sound', form: 'sound' },
    ],
  },
  {
    id: 'conversion',
    title: 'Energy conversion',
    summary: 'Devices change energy from one form to another.',
    body: [
      'A conversion takes energy in one form and delivers it in other forms.',
      'Real conversions almost always produce more than one output — usually including some thermal energy.',
    ],
    example: 'A solar panel: light → electrical (+ thermal).',
    diagram: [
      { label: 'Light', form: 'light' },
      { label: 'Electrical', form: 'electrical' },
    ],
  },
  {
    id: 'conservation',
    title: 'Conservation of Energy',
    summary: 'Energy cannot be created or destroyed.',
    body: [
      'In an isolated system, the total energy stays constant. It can only be transferred or converted.',
      'If 100 J goes into a device, exactly 100 J comes out — in some combination of forms and places.',
    ],
    example: '100 J electrical → 80 J light + 20 J thermal. Total: 100 J.',
    diagram: [
      { label: '100 J in', form: 'electrical' },
      { label: '80 J', form: 'light' },
      { label: '+ 20 J', form: 'thermal' },
    ],
  },
  {
    id: 'dissipation',
    title: 'Energy dissipation',
    summary: 'Energy spreading into the surroundings.',
    body: [
      'Dissipated energy is transferred to the surroundings, usually as heat or sound, and spreads out.',
      'It still exists, but spread-out energy is much harder to use for useful work.',
    ],
    example: 'Brakes stopping a bike warm up the brake pads and the air around them.',
    diagram: [
      { label: 'Motion', form: 'mechanical' },
      { label: 'Heat → air', form: 'thermal' },
    ],
  },
  {
    id: 'entropy',
    title: 'Entropy',
    summary: 'A measure of how spread out energy is.',
    body: [
      'Entropy measures how many ways energy can be arranged — roughly, how spread out it is.',
      'Organised energy (a spinning wheel) has low entropy; the same energy as random particle motion (heat) has higher entropy.',
    ],
    example: 'A drop of ink spreads through water; it never spontaneously gathers back into a drop.',
    diagram: [
      { label: 'Ordered', form: 'mechanical' },
      { label: 'Spread out', form: 'thermal' },
    ],
  },
  {
    id: 'reversible',
    title: 'Reversible vs irreversible',
    summary: 'Can the system AND surroundings return to their original state?',
    body: [
      'A reversible process could be run backwards, leaving no trace in the system or surroundings. It is an idealisation.',
      'Real processes involving friction, resistance or heat flowing across a temperature difference are irreversible.',
    ],
    example: 'An egg can be scrambled, but not unscrambled.',
    diagram: [{ label: 'State A' }, { label: 'State B' }, { label: '✕ back to A' }],
  },
  {
    id: 'second-law',
    title: 'The Second Law of Thermodynamics',
    summary: 'The total entropy of an isolated system never decreases.',
    body: [
      'Heat flows naturally from hot to cold, never the reverse unless work is supplied.',
      'No cyclic engine can convert heat entirely into work: some heat must be rejected to a colder reservoir.',
      'Maximum (Carnot) efficiency = 1 − T_cold / T_hot (temperatures in kelvin).',
    ],
    example: 'Engine with a 500 K source and 300 K surroundings: at most 40% of the heat can become work.',
    diagram: [
      { label: 'Heat in', form: 'thermal' },
      { label: 'Work', form: 'mechanical' },
      { label: '+ rejected heat', form: 'thermal' },
    ],
  },
  {
    id: 'efficiency',
    title: 'Efficiency',
    summary: 'Useful energy out ÷ energy in × 100%.',
    body: [
      'Efficiency tells you what share of the input ends up in the form you wanted.',
      'Efficiency is not the same as conservation: a 30% efficient engine still accounts for 100% of the energy.',
    ],
    example: 'Generator: 85 J electrical from 100 J mechanical → 85% efficient.',
    diagram: [
      { label: '100 J', form: 'mechanical' },
      { label: '85 J useful', form: 'electrical' },
      { label: '15 J dissipated', form: 'thermal' },
    ],
  },
];
