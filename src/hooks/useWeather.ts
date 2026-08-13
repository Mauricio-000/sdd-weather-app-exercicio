import { useRef, useState } from 'react';
import {
  getWeather,
  searchCities,
  WeatherServiceError,
} from '../services/weatherService';
import type { City, WeatherData, WeatherError } from '../types/weather';

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error' | 'empty';

type LastRequest =
  | { type: 'search'; query: string }
  | { type: 'weather'; city: City }
  | null;

export interface UseWeatherResult {
  status: WeatherStatus;
  cities: City[];
  weather: WeatherData | null;
  error: WeatherError | null;
  searchCity: (query: string) => Promise<void>;
  selectCity: (city: City) => Promise<void>;
  retry: () => Promise<void>;
}

function toWeatherError(error: unknown, stage: WeatherError['stage']): WeatherError {
  if (error instanceof WeatherServiceError) {
    return {
      stage: error.stage,
      code: error.code,
      message: error.message,
    };
  }

  return {
    stage,
    code: 'unknown',
    message: 'Não foi possível concluir a consulta. Tente novamente.',
  };
}

export function useWeather(): UseWeatherResult {
  const [status, setStatus] = useState<WeatherStatus>('idle');
  const [cities, setCities] = useState<City[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<WeatherError | null>(null);
  const requestId = useRef(0);
  const lastRequest = useRef<LastRequest>(null);

  async function searchCity(query: string): Promise<void> {
    const normalizedQuery = query.trim();
    const currentRequestId = ++requestId.current;

    if (!normalizedQuery) {
      lastRequest.current = null;
      setStatus('idle');
      setCities([]);
      setWeather(null);
      setError(null);
      return;
    }

    lastRequest.current = { type: 'search', query: normalizedQuery };
    setStatus('loading');
    setCities([]);
    setWeather(null);
    setError(null);

    try {
      const results = await searchCities(normalizedQuery);

      if (currentRequestId !== requestId.current) {
        return;
      }

      setCities(results);
      setStatus(results.length === 0 ? 'empty' : 'success');
    } catch (caughtError) {
      if (currentRequestId !== requestId.current) {
        return;
      }

      setCities([]);
      setError(toWeatherError(caughtError, 'geocoding'));
      setStatus('error');
    }
  }

  async function selectCity(city: City): Promise<void> {
    const currentRequestId = ++requestId.current;

    lastRequest.current = { type: 'weather', city };
    setStatus('loading');
    setWeather(null);
    setError(null);

    try {
      const weatherData = await getWeather(city);

      if (currentRequestId !== requestId.current) {
        return;
      }

      setWeather(weatherData);
      setStatus('success');
    } catch (caughtError) {
      if (currentRequestId !== requestId.current) {
        return;
      }

      setWeather(null);
      setError(toWeatherError(caughtError, 'weather'));
      setStatus('error');
    }
  }

  async function retry(): Promise<void> {
    const request = lastRequest.current;

    if (!request) {
      return;
    }

    if (request.type === 'search') {
      await searchCity(request.query);
      return;
    }

    await selectCity(request.city);
  }

  return {
    status,
    cities,
    weather,
    error,
    searchCity,
    selectCity,
    retry,
  };
}