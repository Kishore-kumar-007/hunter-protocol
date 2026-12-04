import type { Unit } from '@/lib/types';

export const LB_PER_KG = 2.2046226218;

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function kgToDisplay(kg: number, unit: Unit): number {
  return unit === 'kg' ? round(kg, 2) : round(kg * LB_PER_KG, 1);
}

export function displayToKg(value: number, unit: Unit): number {
  return unit === 'kg' ? round(value, 2) : round(value / LB_PER_KG, 2);
}

export function formatLoad(kg: number, unit: Unit): string {
  const display = kgToDisplay(kg, unit);
  const text = Number.isInteger(display) ? String(display) : display.toFixed(1);
  return `${text} ${unit}`;
}
