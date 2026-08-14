import { describe, expect, it } from 'vitest';
import { formatForecastDate, formatObservedAt } from '../../src/lib/format';

const timezone = 'America/Sao_Paulo';
const referenceDate = new Date('2026-08-13T12:00:00Z');

describe('formatForecastDate', () => {
  it('preserva dia da semana e data junto ao rótulo Hoje', () => {
    expect(formatForecastDate('2026-08-13', timezone, referenceDate)).toBe(
      'Hoje, qui., 13 de ago.',
    );
  });

  it('preserva dia da semana e data junto ao rótulo Amanhã', () => {
    expect(formatForecastDate('2026-08-14', timezone, referenceDate)).toBe(
      'Amanhã, sex., 14 de ago.',
    );
  });

  it('formata uma data posterior com o dia', () => {
    const formattedDate = formatForecastDate('2026-08-15', timezone, referenceDate);

    expect(formattedDate).toContain('15');
    expect(formattedDate).not.toBe('Hoje');
    expect(formattedDate).not.toBe('Amanhã');
  });

  it('trata YYYY-MM-DD como data civil em UTC+14', () => {
    expect(formatForecastDate('2026-08-15', 'Pacific/Kiritimati', referenceDate)).toBe(
      'Amanhã, sáb., 15 de ago.',
    );
  });

  it('mantém o dia seguinte civil durante uma transição de horário de verão', () => {
    const beforeDstFallback = new Date('2026-11-01T04:30:00Z');

    expect(formatForecastDate('2026-11-02', 'America/New_York', beforeDstFallback)).toBe(
      'Amanhã, seg., 02 de nov.',
    );
  });
});

describe('formatObservedAt', () => {
  it('preserva a hora local de timestamps sem offset', () => {
    expect(formatObservedAt('2026-08-13T10:25', 'Pacific/Kiritimati')).toBe('10:25');
  });

  it('converte timestamps que representam um instante com offset', () => {
    expect(formatObservedAt('2026-08-13T13:25:00Z', 'America/Sao_Paulo')).toBe('10:25');
  });

  it('retorna fallback para horário inválido', () => {
    expect(formatObservedAt('2026-08-13T25:70', timezone)).toBe('Não disponível');
  });
});
