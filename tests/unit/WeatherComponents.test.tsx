import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import App from '../../src/App';
import CurrentWeather from '../../src/components/CurrentWeather';
import EmptyState from '../../src/components/states/EmptyState';
import ErrorState from '../../src/components/states/ErrorState';
import LoadingState from '../../src/components/states/LoadingState';
import UnitToggle from '../../src/components/UnitToggle';
import { useWeather } from '../../src/hooks/useWeather';
import type { UseWeatherResult } from '../../src/hooks/useWeather';
import { MOCK_WEATHER } from '../../src/mocks/weatherData';

vi.mock('../../src/hooks/useWeather', () => ({
  useWeather: vi.fn(),
}));

const mockedUseWeather = vi.mocked(useWeather);

function createUseWeatherResult(overrides: Partial<UseWeatherResult> = {}): UseWeatherResult {
  return {
    status: 'idle',
    cities: [],
    weather: null,
    error: null,
    searchCity: vi.fn().mockResolvedValue(undefined),
    selectCity: vi.fn().mockResolvedValue(undefined),
    retry: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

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

  it('instrui a pesquisar uma cidade ao iniciar o App', () => {
    mockedUseWeather.mockReturnValue(createUseWeatherResult());

    render(<App />);

    expect(screen.getByText('Pesquise uma cidade para ver a previsão.')).toBeInTheDocument();
  });

  it('exibe cidades retornadas e seleciona a cidade clicada', async () => {
    const user = userEvent.setup();
    const selectCity = vi.fn().mockResolvedValue(undefined);

    mockedUseWeather.mockReturnValue(
      createUseWeatherResult({
        status: 'success',
        cities: [MOCK_WEATHER.city],
        selectCity,
      }),
    );

    render(<App />);

    await user.click(screen.getByRole('button', { name: 'São Paulo, São Paulo, Brasil' }));

    expect(selectCity).toHaveBeenCalledWith(MOCK_WEATHER.city);
  });

  it('não exibe a lista de cidades durante loading mesmo com cities preenchido', () => {
    mockedUseWeather.mockReturnValue(
      createUseWeatherResult({
        status: 'loading',
        cities: [MOCK_WEATHER.city],
      }),
    );

    render(<App />);

    expect(screen.queryByRole('list', { name: 'Cidades encontradas' })).not.toBeInTheDocument();
  });

  it('exibe os dados do hook e converte para Fahrenheit sem buscar cidades', async () => {
    const user = userEvent.setup();
    const searchCity = vi.fn().mockResolvedValue(undefined);
    const selectCity = vi.fn().mockResolvedValue(undefined);

    mockedUseWeather.mockReturnValue(
      createUseWeatherResult({
        status: 'success',
        weather: MOCK_WEATHER,
        searchCity,
        selectCity,
      }),
    );

    render(<App />);

    expect(screen.getByText('São Paulo')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(5);
    expect(screen.getByText('21°')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '°F' }));

    expect(screen.getByText('70°')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '°F' })).toHaveAttribute('aria-pressed', 'true');
    expect(searchCity).not.toHaveBeenCalled();
    expect(selectCity).not.toHaveBeenCalled();
  });

  it('converte a temperatura atual de 0 graus Celsius para 32 graus Fahrenheit', async () => {
    const user = userEvent.setup();
    const weatherWithZeroDegrees = {
      ...MOCK_WEATHER,
      current: {
        ...MOCK_WEATHER.current,
        temperatureCelsius: 0,
      },
    };
    let unit: 'celsius' | 'fahrenheit' = 'celsius';
    const onUnitChange = vi.fn((nextUnit: 'celsius' | 'fahrenheit') => {
      unit = nextUnit;
    });

    const { rerender } = render(
      <>
        <CurrentWeather data={weatherWithZeroDegrees} unit={unit} />
        <UnitToggle onUnitChange={onUnitChange} unit={unit} />
      </>,
    );

    expect(screen.getByText('0°')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '°F' }));
    rerender(
      <>
        <CurrentWeather data={weatherWithZeroDegrees} unit={unit} />
        <UnitToggle onUnitChange={onUnitChange} unit={unit} />
      </>,
    );

    expect(screen.getByText('32°')).toBeInTheDocument();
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

  it('move o foco para a área de resultados quando o carregamento termina', () => {
    mockedUseWeather.mockReturnValue(createUseWeatherResult({ status: 'loading' }));

    const { rerender } = render(<App />);

    mockedUseWeather.mockReturnValue(
      createUseWeatherResult({ status: 'success', weather: MOCK_WEATHER }),
    );
    rerender(<App />);

    expect(screen.getByRole('heading', { name: 'São Paulo' }).closest('main')).toHaveFocus();
  });
});
