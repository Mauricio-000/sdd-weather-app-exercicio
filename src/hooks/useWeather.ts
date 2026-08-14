import { useRef, useState } from 'react';
import {
  getWeather,
  searchCities,
  WeatherServiceError,
} from '../services/weatherService';
import type { City, WeatherData, WeatherError, WeatherLoading } from '../types/weather';

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error' | 'empty';

type LastRequest =
  | { type: 'search'; query: string }
  | { type: 'weather'; city: City }
  | null;

export interface UseWeatherResult {
  status: WeatherStatus;
  loading: WeatherLoading | null;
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
  const [loading, setLoading] = useState<WeatherLoading | null>(null);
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
      setLoading(null);
      setCities([]);
      setWeather(null);
      setError(null);
      return;
    }

    lastRequest.current = { type: 'search', query: normalizedQuery };
    setStatus('loading');
    setLoading({ stage: 'geocoding' });
    setCities([]);
    setWeather(null);
    setError(null);

    try {
      const results = await searchCities(normalizedQuery);

      if (currentRequestId !== requestId.current) {
        return;
      }

      setCities(results);
      setLoading(null);
      setStatus(results.length === 0 ? 'empty' : 'success');
    } catch (caughtError) {
      if (currentRequestId !== requestId.current) {
        return;
      }

      setCities([]);
      setLoading(null);
      setError(toWeatherError(caughtError, 'geocoding'));
      setStatus('error');
    }
  }

  async function selectCity(city: City): Promise<void> {
    const currentRequestId = ++requestId.current;

    lastRequest.current = { type: 'weather', city };
    setStatus('loading');
    setLoading({ stage: 'weather', cityName: city.name });
    setWeather(null);
    setError(null);

    try {
      const weatherData = await getWeather(city);

      if (currentRequestId !== requestId.current) {
        return;
      }

      setWeather(weatherData);
      setLoading(null);
      setStatus('success');
    } catch (caughtError) {
      if (currentRequestId !== requestId.current) {
        return;
      }

      setWeather(null);
      setLoading(null);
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
    loading,
    cities,
    weather,
    error,
    searchCity,
    selectCity,
    retry,
  };
}