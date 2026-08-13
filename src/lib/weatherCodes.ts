import type { CurrentWeather } from '../types/weather';

export type WeatherCondition = Pick<CurrentWeather, 'condition' | 'accessibleLabel'>;

const weatherConditions: Record<number, WeatherCondition> = {
  0: { condition: 'Céu limpo', accessibleLabel: 'Ícone de céu limpo' },
  1: { condition: 'Principalmente limpo', accessibleLabel: 'Ícone de céu principalmente limpo' },
  2: { condition: 'Parcialmente nublado', accessibleLabel: 'Ícone de céu parcialmente nublado' },
  3: { condition: 'Nublado', accessibleLabel: 'Ícone de céu nublado' },
  45: { condition: 'Neblina', accessibleLabel: 'Ícone de neblina' },
  48: { condition: 'Neblina', accessibleLabel: 'Ícone de neblina' },
  51: { condition: 'Chuvisco', accessibleLabel: 'Ícone de chuvisco' },
  53: { condition: 'Chuvisco', accessibleLabel: 'Ícone de chuvisco' },
  55: { condition: 'Chuvisco', accessibleLabel: 'Ícone de chuvisco' },
  56: { condition: 'Chuvisco congelante', accessibleLabel: 'Ícone de chuvisco congelante' },
  57: { condition: 'Chuvisco congelante', accessibleLabel: 'Ícone de chuvisco congelante' },
  61: { condition: 'Chuva', accessibleLabel: 'Ícone de chuva' },
  63: { condition: 'Chuva', accessibleLabel: 'Ícone de chuva' },
  65: { condition: 'Chuva', accessibleLabel: 'Ícone de chuva' },
  66: { condition: 'Chuva congelante', accessibleLabel: 'Ícone de chuva congelante' },
  67: { condition: 'Chuva congelante', accessibleLabel: 'Ícone de chuva congelante' },
  71: { condition: 'Neve', accessibleLabel: 'Ícone de neve' },
  73: { condition: 'Neve', accessibleLabel: 'Ícone de neve' },
  75: { condition: 'Neve', accessibleLabel: 'Ícone de neve' },
  77: { condition: 'Neve', accessibleLabel: 'Ícone de neve' },
  80: { condition: 'Pancadas de chuva', accessibleLabel: 'Ícone de pancadas de chuva' },
  81: { condition: 'Pancadas de chuva', accessibleLabel: 'Ícone de pancadas de chuva' },
  82: { condition: 'Pancadas de chuva', accessibleLabel: 'Ícone de pancadas de chuva' },
  85: { condition: 'Pancadas de neve', accessibleLabel: 'Ícone de pancadas de neve' },
  86: { condition: 'Pancadas de neve', accessibleLabel: 'Ícone de pancadas de neve' },
  95: { condition: 'Trovoada', accessibleLabel: 'Ícone de trovoada' },
  96: { condition: 'Trovoada com granizo', accessibleLabel: 'Ícone de trovoada com granizo' },
  99: { condition: 'Trovoada com granizo', accessibleLabel: 'Ícone de trovoada com granizo' },
};

export const unknownCondition: WeatherCondition = {
  condition: 'Condição meteorológica não disponível',
  accessibleLabel: 'Ícone de condição meteorológica não disponível',
};

export function getWeatherCondition(code: number): WeatherCondition {
  return weatherConditions[code] ?? unknownCondition;
}