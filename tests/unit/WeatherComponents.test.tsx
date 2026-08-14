import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import App from '../../src/App';
import CurrentWeather from '../../src/components/CurrentWeather';
import EmptyState from '../../src/components/states/EmptyState';
import ErrorState from '../../src/components/states/ErrorState';
import LoadingState from '../../src/components/states/LoadingState';
import UnitToggle from '../../src/components/UnitToggle';
import WeatherIcon from '../../src/components/WeatherIcon';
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
    loading: null,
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
        loading: { stage: 'geocoding' },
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
    expect(screen.getByText('21 °C')).toBeInTheDocument();
    expect(screen.getAllByText('16 °C')).toHaveLength(2);
    expect(screen.getAllByText('24 °C')).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: '°F' }));

    expect(screen.getByText('70 °F')).toBeInTheDocument();
    expect(screen.getAllByText('61 °F')).toHaveLength(2);
    expect(screen.getAllByText('75 °F')).toHaveLength(2);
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

    expect(screen.getByText('0 °C')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '°F' }));
    rerender(
      <>
        <CurrentWeather data={weatherWithZeroDegrees} unit={unit} />
        <UnitToggle onUnitChange={onUnitChange} unit={unit} />
      </>,
    );

    expect(screen.getByText('32 °F')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '°F' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('diferencia os loadings e identifica a cidade da consulta meteorológica', () => {
    const { rerender } = render(<LoadingState loading={{ stage: 'geocoding' }} />);

    expect(screen.getByRole('status')).toHaveTextContent('Buscando cidades...');

    rerender(<LoadingState loading={{ stage: 'weather', cityName: 'São Paulo' }} />);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Carregando previsão para São Paulo...',
    );
  });

  it('renderiza estados acessíveis e permite tentar novamente', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <>
        <LoadingState loading={{ stage: 'geocoding' }} />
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

  it('não reinterpreta observedAt sem offset no fuso do navegador', () => {
    const localObservedAtData = {
      ...MOCK_WEATHER,
      current: {
        ...MOCK_WEATHER.current,
        observedAt: '2026-08-13T10:25',
      },
    };

    render(<CurrentWeather data={localObservedAtData} unit="celsius" />);

    expect(screen.getByText('10:25')).toBeInTheDocument();
  });

  it.each([
    [0, 'Ícone de céu limpo'],
    [1, 'Ícone de céu principalmente limpo'],
    [2, 'Ícone de céu parcialmente nublado'],
    [3, 'Ícone de céu nublado'],
    [45, 'Ícone de neblina'],
    [48, 'Ícone de neblina'],
    [51, 'Ícone de chuvisco'],
    [53, 'Ícone de chuvisco'],
    [55, 'Ícone de chuvisco'],
    [56, 'Ícone de chuvisco congelante'],
    [57, 'Ícone de chuvisco congelante'],
    [61, 'Ícone de chuva'],
    [63, 'Ícone de chuva'],
    [65, 'Ícone de chuva'],
    [66, 'Ícone de chuva congelante'],
    [67, 'Ícone de chuva congelante'],
    [71, 'Ícone de neve'],
    [73, 'Ícone de neve'],
    [75, 'Ícone de neve'],
    [77, 'Ícone de neve'],
    [80, 'Ícone de pancadas de chuva'],
    [81, 'Ícone de pancadas de chuva'],
    [82, 'Ícone de pancadas de chuva'],
    [85, 'Ícone de pancadas de neve'],
    [86, 'Ícone de pancadas de neve'],
    [95, 'Ícone de trovoada'],
    [96, 'Ícone de trovoada com granizo'],
    [99, 'Ícone de trovoada com granizo'],
  ])('renderiza representação visual para o código WMO %i', (code, accessibleLabel) => {
    render(<WeatherIcon accessibleLabel={accessibleLabel} code={code} />);

    expect(screen.getByRole('img', { name: accessibleLabel })).not.toHaveTextContent('🌡️');
  });

  it('mantém o foco da busca quando o carregamento termina', async () => {
    const user = userEvent.setup();
    mockedUseWeather.mockReturnValue(
      createUseWeatherResult({ status: 'loading', loading: { stage: 'geocoding' } }),
    );

    const { rerender } = render(<App />);
    const searchInput = screen.getByRole('searchbox', { name: 'Nome da cidade' });
    await user.click(searchInput);

    mockedUseWeather.mockReturnValue(
      createUseWeatherResult({ status: 'success', weather: MOCK_WEATHER }),
    );
    rerender(<App />);

    expect(searchInput).toHaveFocus();
  });

  it('vincula a atribuição à fonte Open-Meteo', () => {
    mockedUseWeather.mockReturnValue(createUseWeatherResult());

    render(<App />);

    expect(screen.getByRole('link', { name: 'Open-Meteo' })).toHaveAttribute(
      'href',
      'https://open-meteo.com/',
    );
  });
});
