import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useWeather } from '../../src/hooks/useWeather';
import { MOCK_WEATHER } from '../../src/mocks/weatherData';
import {
  getWeather,
  searchCities,
  WeatherServiceError,
} from '../../src/services/weatherService';
import type { City, WeatherData } from '../../src/types/weather';

vi.mock('../../src/services/weatherService', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/services/weatherService')>();

  return {
    ...original,
    getWeather: vi.fn(),
    searchCities: vi.fn(),
  };
});

const recife: City = {
  id: 3390760,
  name: 'Recife',
  country: 'Brasil',
  countryCode: 'BR',
  region: 'Pernambuco',
  latitude: -8.0539,
  longitude: -34.8811,
  timezone: 'America/Recife',
};

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((promiseResolve, promiseReject) => {
    resolve = promiseResolve;
    reject = promiseReject;
  });

  return { promise, resolve, reject };
}

beforeEach(() => {
  vi.mocked(searchCities).mockReset();
  vi.mocked(getWeather).mockReset();
});

describe('useWeather', () => {
  it('descarta uma resposta de geocoding obsoleta', async () => {
    const firstRequest = createDeferred<City[]>();
    const secondRequest = createDeferred<City[]>();
    vi.mocked(searchCities)
      .mockReturnValueOnce(firstRequest.promise)
      .mockReturnValueOnce(secondRequest.promise);
    const { result } = renderHook(() => useWeather());

    let firstSearch!: Promise<void>;
    let secondSearch!: Promise<void>;
    act(() => {
      firstSearch = result.current.searchCity('São Paulo');
      secondSearch = result.current.searchCity('Recife');
    });

    await act(async () => {
      secondRequest.resolve([recife]);
      await secondSearch;
    });
    expect(result.current.cities).toEqual([recife]);

    await act(async () => {
      firstRequest.resolve([MOCK_WEATHER.city]);
      await firstSearch;
    });

    expect(result.current.status).toBe('success');
    expect(result.current.cities).toEqual([recife]);
  });

  it('repete o geocoding com o mesmo termo normalizado', async () => {
    vi.mocked(searchCities)
      .mockRejectedValueOnce(new WeatherServiceError('geocoding', 'network', 'Falha'))
      .mockResolvedValueOnce([recife]);
    const { result } = renderHook(() => useWeather());

    await act(async () => {
      await result.current.searchCity('  Recife  ');
    });
    expect(result.current.status).toBe('error');

    await act(async () => {
      await result.current.retry();
    });

    expect(searchCities).toHaveBeenNthCalledWith(1, 'Recife');
    expect(searchCities).toHaveBeenNthCalledWith(2, 'Recife');
    expect(result.current.cities).toEqual([recife]);
  });

  it('repete a consulta de weather com a mesma City', async () => {
    const recifeWeather: WeatherData = { ...MOCK_WEATHER, city: recife };
    vi.mocked(getWeather)
      .mockRejectedValueOnce(new WeatherServiceError('weather', 'network', 'Falha'))
      .mockResolvedValueOnce(recifeWeather);
    const { result } = renderHook(() => useWeather());

    await act(async () => {
      await result.current.selectCity(recife);
    });
    expect(result.current.status).toBe('error');

    await act(async () => {
      await result.current.retry();
    });

    expect(getWeather).toHaveBeenNthCalledWith(1, recife);
    expect(getWeather).toHaveBeenNthCalledWith(2, recife);
    expect(result.current.weather).toEqual(recifeWeather);
  });

  it('remove imediatamente os dados antigos ao trocar de cidade', async () => {
    const nextWeather = createDeferred<WeatherData>();
    vi.mocked(getWeather)
      .mockResolvedValueOnce(MOCK_WEATHER)
      .mockReturnValueOnce(nextWeather.promise);
    const { result } = renderHook(() => useWeather());

    await act(async () => {
      await result.current.selectCity(MOCK_WEATHER.city);
    });
    expect(result.current.weather).toEqual(MOCK_WEATHER);

    let nextRequest!: Promise<void>;
    act(() => {
      nextRequest = result.current.selectCity(recife);
    });

    expect(result.current.status).toBe('loading');
    expect(result.current.weather).toBeNull();

    await act(async () => {
      nextWeather.resolve({ ...MOCK_WEATHER, city: recife });
      await nextRequest;
    });
  });

  it('impede que uma resposta weather antiga sobrescreva a cidade mais recente', async () => {
    const firstWeatherRequest = createDeferred<WeatherData>();
    const secondWeatherRequest = createDeferred<WeatherData>();
    const recifeWeather: WeatherData = { ...MOCK_WEATHER, city: recife };
    vi.mocked(getWeather)
      .mockReturnValueOnce(firstWeatherRequest.promise)
      .mockReturnValueOnce(secondWeatherRequest.promise);
    const { result } = renderHook(() => useWeather());

    let firstSelection!: Promise<void>;
    let secondSelection!: Promise<void>;
    act(() => {
      firstSelection = result.current.selectCity(MOCK_WEATHER.city);
      secondSelection = result.current.selectCity(recife);
    });

    await act(async () => {
      secondWeatherRequest.resolve(recifeWeather);
      await secondSelection;
    });
    expect(result.current.weather).toEqual(recifeWeather);

    await act(async () => {
      firstWeatherRequest.resolve(MOCK_WEATHER);
      await firstSelection;
    });

    expect(result.current.status).toBe('success');
    expect(result.current.weather).toEqual(recifeWeather);
  });
});