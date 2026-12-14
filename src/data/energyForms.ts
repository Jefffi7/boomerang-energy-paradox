import type { EnergyForm } from '../types';

export interface EnergyFormMeta {
  label: string;
  short: string;
  color: string;
  glow: string;
  text: string;
  bg: string;
  border: string;
  symbol: string;
}

/** Visual identity of every energy form (consistent across the whole app). */
export const ENERGY: Record<EnergyForm, EnergyFormMeta> = {
  light: {
    label: 'Light Energy',
    short: 'Light',
    color: '#ffd84d',
    glow: 'rgba(255,216,77,0.55)',
    text: 'text-energy-light',
    bg: 'bg-energy-light/15',
    border: 'border-energy-light/40',
    symbol: '☀',
  },
  electrical: {
    label: 'Electrical Energy',
    short: 'Electrical',
    color: '#22e6ff',
    glow: 'rgba(34,230,255,0.55)',
    text: 'text-energy-electrical',
    bg: 'bg-energy-electrical/15',
    border: 'border-energy-electrical/40',
    symbol: '⚡',
  },
  mechanical: {
    label: 'Mechanical Energy',
    short: 'Mechanical',
    color: '#a78bfa',
    glow: 'rgba(167,139,250,0.55)',
    text: 'text-energy-mechanical',
    bg: 'bg-energy-mechanical/15',
    border: 'border-energy-mechanical/40',
    symbol: '⚙',
  },
  thermal: {
    label: 'Thermal Energy',
    short: 'Thermal',
    color: '#ff7a3d',
    glow: 'rgba(255,122,61,0.55)',
    text: 'text-energy-thermal',
    bg: 'bg-energy-thermal/15',
    border: 'border-energy-thermal/40',
    symbol: '🔥',
  },
  chemical: {
    label: 'Chemical Energy',
    short: 'Chemical',
    color: '#4ade80',
    glow: 'rgba(74,222,128,0.55)',
    text: 'text-energy-chemical',
    bg: 'bg-energy-chemical/15',
    border: 'border-energy-chemical/40',
    symbol: '⬡',
  },
  sound: {
    label: 'Sound Energy',
    short: 'Sound',
    color: '#f472b6',
    glow: 'rgba(244,114,182,0.55)',
    text: 'text-energy-sound',
    bg: 'bg-energy-sound/15',
    border: 'border-energy-sound/40',
    symbol: '♪',
  },
};
