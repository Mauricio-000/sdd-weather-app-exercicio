import type { Unit } from '../types/weather';

export function toFahrenheit(celsius: number): number {
  return Math.round((celsius * 9) / 5 + 32);
}

export function formatTemperature(celsius: number, unit: Unit): string {
  const value = unit === 'fahrenheit' ? toFahrenheit(celsius) : Math.round(celsius);
  return `${value} ${unit === 'fahrenheit' ? '°F' : '°C'}`;
}
