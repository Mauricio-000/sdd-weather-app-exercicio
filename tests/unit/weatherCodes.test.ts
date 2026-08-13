import { describe, expect, it } from 'vitest';
import { getWeatherCondition, unknownCondition } from '../../src/lib/weatherCodes';

describe('weather codes', () => {
  it('mapeia céu limpo', () => {
    expect(getWeatherCondition(0)).toEqual({
      condition: 'Céu limpo',
      accessibleLabel: 'Ícone de céu limpo',
    });
  });

  it('mapeia chuva', () => {
    expect(getWeatherCondition(61)).toEqual({
      condition: 'Chuva',
      accessibleLabel: 'Ícone de chuva',
    });
  });

  it('mapeia trovoada com granizo', () => {
    expect(getWeatherCondition(96)).toEqual({
      condition: 'Trovoada com granizo',
      accessibleLabel: 'Ícone de trovoada com granizo',
    });
  });

  it('retorna fallback para código desconhecido', () => {
    expect(getWeatherCondition(999)).toEqual(unknownCondition);
  });
});
