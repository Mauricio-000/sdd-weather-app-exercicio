import { describe, expect, it } from 'vitest';
import { formatForecastDate } from '../../src/lib/format';

const timezone = 'America/Sao_Paulo';
const referenceDate = new Date('2026-08-13T12:00:00Z');

describe('formatForecastDate', () => {
  it('formata a data de referência como Hoje', () => {
    expect(formatForecastDate('2026-08-13', timezone, referenceDate)).toBe('Hoje');
  });

  it('formata o dia seguinte como Amanhã', () => {
    expect(formatForecastDate('2026-08-14', timezone, referenceDate)).toBe('Amanhã');
  });

  it('formata uma data posterior com o dia', () => {
    const formattedDate = formatForecastDate('2026-08-15', timezone, referenceDate);

    expect(formattedDate).toContain('15');
    expect(formattedDate).not.toBe('Hoje');
    expect(formattedDate).not.toBe('Amanhã');
  });
});
