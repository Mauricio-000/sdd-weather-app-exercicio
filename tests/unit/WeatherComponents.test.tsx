import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import App from '../../src/App';
import CurrentWeather from '../../src/components/CurrentWeather';
import EmptyState from '../../src/components/states/EmptyState';
import ErrorState from '../../src/components/states/ErrorState';
import LoadingState from '../../src/components/states/LoadingState';
import UnitToggle from '../../src/components/UnitToggle';
import { MOCK_WEATHER } from '../../src/mocks/weatherData';

describe('Weather UI components', () => {
  it('expõe a unidade ativa com aria-pressed', async () => {
    const user = userEvent.setup();
    const onUnitChange = vi.fn();

    render(<UnitToggle onUnitChange={onUnitChange} unit="celsius" />);

    expect(screen.getByRole('button', { name: '°C' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '°F' })).toHaveAttribute('aria-pressed', 'false');

    await user.click(screen.getByRole('button', { name: '°F' }));

    expect(onUnitChange).toHaveBeenCalledWith('fahrenheit');
  });

  it('renderiza o mock, cinco cards e converte a unidade no App', async () => {
    const user = userEvent.setup();

    render(<App />);

    expect(screen.getByText('São Paulo')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(5);
    expect(screen.getByText('21°')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '°F' }));

    expect(screen.getByText('70°')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '°F' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('renderiza estados acessíveis e permite tentar novamente', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <>
        <LoadingState />
        <EmptyState />
        <ErrorState onRetry={onRetry} />
      </>,
    );

    expect(screen.getAllByRole('status')).toHaveLength(2);
    expect(screen.getByText('Nenhuma cidade encontrada. Tente outra busca.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(onRetry).toHaveBeenCalledOnce();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('mostra fallback quando observedAt é inválido', () => {
    const invalidObservedAtData = {
      ...MOCK_WEATHER,
      current: {
        ...MOCK_WEATHER.current,
        observedAt: 'invalid-date',
      },
    };

    render(<CurrentWeather data={invalidObservedAtData} unit="celsius" />);

    expect(screen.getByText('Não disponível')).toBeInTheDocument();
  });
});
