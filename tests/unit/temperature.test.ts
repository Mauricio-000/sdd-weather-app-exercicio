import { describe, expect, it } from 'vitest';
import { formatTemperature, toFahrenheit } from '../../src/lib/temperature';

describe('temperature', () => {
  it('converte zero Celsius para 32 Fahrenheit', () => {
    expect(toFahrenheit(0)).toBe(32);
  });

  it('converte 100 Celsius para 212 Fahrenheit', () => {
    expect(toFahrenheit(100)).toBe(212);
  });

  it('mantém -40 como -40 Fahrenheit', () => {
    expect(toFahrenheit(-40)).toBe(-40);
  });

  it('arredonda o resultado da conversão para o inteiro mais próximo', () => {
    expect(toFahrenheit(20.4)).toBe(69);
  });

  it('formata a temperatura com o símbolo de grau em cada unidade', () => {
    expect(formatTemperature(21.6, 'celsius')).toBe('22 °C');
    expect(formatTemperature(0, 'fahrenheit')).toBe('32 °F');
  });
});