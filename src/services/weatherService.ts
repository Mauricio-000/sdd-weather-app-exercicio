import type {
  City,
  CurrentWeather,
  ForecastDay,
  WeatherData,
  WeatherErrorCode,
  WeatherErrorStage,
} from '../types/weather';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const REQUEST_TIMEOUT_MS = 10_000;
const FORECAST_DAYS = 5;
const MAX_CITY_RESULTS = 5;

type WeatherCondition = Pick<CurrentWeather, 'condition' | 'accessibleLabel'>;

const weatherConditions: Record<number, WeatherCondition> = {
  0: { condition: 'Céu limpo', accessibleLabel: 'Ícone de céu limpo' },
  1: {
    condition: 'Principalmente limpo',
    accessibleLabel: 'Ícone de céu principalmente limpo',
  },
  2: {
    condition: 'Parcialmente nublado',
    accessibleLabel: 'Ícone de céu parcialmente nublado',
  },
  3: { condition: 'Nublado', accessibleLabel: 'Ícone de céu nublado' },
  45: { condition: 'Neblina', accessibleLabel: 'Ícone de neblina' },
  48: { condition: 'Neblina', accessibleLabel: 'Ícone de neblina' },
  51: { condition: 'Chuvisco', accessibleLabel: 'Ícone de chuvisco' },
  53: { condition: 'Chuvisco', accessibleLabel: 'Ícone de chuvisco' },
  55: { condition: 'Chuvisco', accessibleLabel: 'Ícone de chuvisco' },
  56: {
    condition: 'Chuvisco congelante',
    accessibleLabel: 'Ícone de chuvisco congelante',
  },
  57: {
    condition: 'Chuvisco congelante',
    accessibleLabel: 'Ícone de chuvisco congelante',
  },
  61: { condition: 'Chuva', accessibleLabel: 'Ícone de chuva' },
  63: { condition: 'Chuva', accessibleLabel: 'Ícone de chuva' },
  65: { condition: 'Chuva', accessibleLabel: 'Ícone de chuva' },
  66: {
    condition: 'Chuva congelante',
    accessibleLabel: 'Ícone de chuva congelante',
  },
  67: {
    condition: 'Chuva congelante',
    accessibleLabel: 'Ícone de chuva congelante',
  },
  71: { condition: 'Neve', accessibleLabel: 'Ícone de neve' },
  73: { condition: 'Neve', accessibleLabel: 'Ícone de neve' },
  75: { condition: 'Neve', accessibleLabel: 'Ícone de neve' },
  77: { condition: 'Neve', accessibleLabel: 'Ícone de neve' },
  80: {
    condition: 'Pancadas de chuva',
    accessibleLabel: 'Ícone de pancadas de chuva',
  },
  81: {
    condition: 'Pancadas de chuva',
    accessibleLabel: 'Ícone de pancadas de chuva',
  },
  82: {
    condition: 'Pancadas de chuva',
    accessibleLabel: 'Ícone de pancadas de chuva',
  },
  85: {
    condition: 'Pancadas de neve',
    accessibleLabel: 'Ícone de pancadas de neve',
  },
  86: {
    condition: 'Pancadas de neve',
    accessibleLabel: 'Ícone de pancadas de neve',
  },
  95: { condition: 'Trovoada', accessibleLabel: 'Ícone de trovoada' },
  96: {
    condition: 'Trovoada com granizo',
    accessibleLabel: 'Ícone de trovoada com granizo',
  },
  99: {
    condition: 'Trovoada com granizo',
    accessibleLabel: 'Ícone de trovoada com granizo',
  },
};

const unknownCondition: WeatherCondition = {
  condition: 'Condição meteorológica não disponível',
  accessibleLabel: 'Ícone de condição meteorológica não disponível',
};

export class WeatherServiceError extends Error {
  readonly stage: WeatherErrorStage;
  readonly code: WeatherErrorCode;

  constructor(stage: WeatherErrorStage, code: WeatherErrorCode, message: string) {
    super(message);
    this.name = 'WeatherServiceError';
    this.stage = stage;
    this.code = code;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function getCondition(weatherCode: number): WeatherCondition {
  return weatherConditions[weatherCode] ?? unknownCondition;
}

function getErrorMessage(stage: WeatherErrorStage, code: WeatherErrorCode): string {
  if (code === 'timeout') {
    return stage === 'geocoding'
      ? 'A busca de cidades demorou mais que o esperado. Tente novamente.'
      : 'A consulta do clima demorou mais que o esperado. Tente novamente.';
  }

  if (code === 'rate_limit') {
    return 'O serviço meteorológico está temporariamente indisponível. Tente novamente em instantes.';
  }

  if (code === 'invalid_response') {
    return 'O serviço meteorológico retornou dados incompletos. Tente novamente.';
  }

  return stage === 'geocoding'
    ? 'Não foi possível buscar as cidades. Verifique sua conexão e tente novamente.'
    : 'Não foi possível consultar o clima. Verifique sua conexão e tente novamente.';
}

function isAbortError(error: unknown): boolean {
  return isRecord(error) && error.name === 'AbortError';
}

function normalizeCity(value: unknown): City {
  if (!isRecord(value)) {
    throw new WeatherServiceError(
      'geocoding',
      'invalid_response',
      getErrorMessage('geocoding', 'invalid_response'),
    );
  }

  const { id, name, country, country_code, admin1, latitude, longitude, timezone } = value;

  if (
    !isFiniteNumber(id) ||
    !isString(name) ||
    !isString(country) ||
    !isFiniteNumber(latitude) ||
    !isFiniteNumber(longitude) ||
    !isString(timezone)
  ) {
    throw new WeatherServiceError(
      'geocoding',
      'invalid_response',
      getErrorMessage('geocoding', 'invalid_response'),
    );
  }

  return {
    id,
    name,
    country,
    ...(isString(country_code) ? { countryCode: country_code } : {}),
    ...(isString(admin1) ? { region: admin1 } : {}),
    latitude,
    longitude,
    timezone,
  };
}

function getRequiredArray(value: unknown): unknown[] {
  if (!Array.isArray(value)) {
    throw new WeatherServiceError(
      'weather',
      'invalid_response',
      getErrorMessage('weather', 'invalid_response'),
    );
  }

  return value;
}

function normalizeWeatherData(payload: unknown, city: City): WeatherData {
  if (!isRecord(payload) || !isRecord(payload.current) || !isRecord(payload.daily)) {
    throw new WeatherServiceError(
      'weather',
      'invalid_response',
      getErrorMessage('weather', 'invalid_response'),
    );
  }

  const currentTemperature = payload.current.temperature_2m;
  const currentWeatherCode = payload.current.weather_code;
  const observedAt = payload.current.time;

  if (!isFiniteNumber(currentTemperature) || !isFiniteNumber(currentWeatherCode)) {
    throw new WeatherServiceError(
      'weather',
      'invalid_response',
      getErrorMessage('weather', 'invalid_response'),
    );
  }

  const dates = getRequiredArray(payload.daily.time);
  const minimums = getRequiredArray(payload.daily.temperature_2m_min);
  const maximums = getRequiredArray(payload.daily.temperature_2m_max);
  const weatherCodes = getRequiredArray(payload.daily.weather_code);
  const precipitationProbabilities = payload.daily.precipitation_probability_max;
  const precipitationAmounts = payload.daily.precipitation_sum;

  if (
    dates.length < FORECAST_DAYS ||
    minimums.length < FORECAST_DAYS ||
    maximums.length < FORECAST_DAYS ||
    weatherCodes.length < FORECAST_DAYS ||
    (precipitationProbabilities !== undefined &&
      (!Array.isArray(precipitationProbabilities) ||
        precipitationProbabilities.length < FORECAST_DAYS)) ||
    (precipitationAmounts !== undefined &&
      (!Array.isArray(precipitationAmounts) || precipitationAmounts.length < FORECAST_DAYS))
  ) {
    throw new WeatherServiceError(
      'weather',
      'invalid_response',
      getErrorMessage('weather', 'invalid_response'),
    );
  }

  const currentCondition = getCondition(currentWeatherCode);
  const forecast: ForecastDay[] = Array.from({ length: FORECAST_DAYS }, (_, index) => {
    const date = dates[index];
    const minimumCelsius = minimums[index];
    const maximumCelsius = maximums[index];
    const weatherCode = weatherCodes[index];

    if (
      !isString(date) ||
      !isFiniteNumber(minimumCelsius) ||
      !isFiniteNumber(maximumCelsius) ||
      !isFiniteNumber(weatherCode)
    ) {
      throw new WeatherServiceError(
        'weather',
        'invalid_response',
        getErrorMessage('weather', 'invalid_response'),
      );
    }

    const condition = getCondition(weatherCode);
    const precipitationProbability = Array.isArray(precipitationProbabilities)
      ? precipitationProbabilities[index]
      : undefined;
    const precipitationAmount = Array.isArray(precipitationAmounts)
      ? precipitationAmounts[index]
      : undefined;

    return {
      date,
      minimumCelsius,
      maximumCelsius,
      condition: condition.condition,
      weatherCode,
      ...(isFiniteNumber(precipitationProbability)
        ? { precipitationProbabilityPercent: precipitationProbability }
        : {}),
      ...(isFiniteNumber(precipitationAmount) ? { precipitationMm: precipitationAmount } : {}),
      accessibleLabel: condition.accessibleLabel,
    };
  });

  return {
    city,
    current: {
      temperatureCelsius: currentTemperature,
      condition: currentCondition.condition,
      weatherCode: currentWeatherCode,
      ...(isString(observedAt) ? { observedAt } : {}),
      accessibleLabel: currentCondition.accessibleLabel,
    },
    forecast,
    fetchedAt: new Date().toISOString(),
  };
}

async function fetchJson(url: URL, stage: WeatherErrorStage): Promise<unknown> {
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      const code: WeatherErrorCode = response.status === 429 ? 'rate_limit' : 'unknown';
      throw new WeatherServiceError(stage, code, getErrorMessage(stage, code));
    }

    try {
      return await response.json();
    } catch {
      throw new WeatherServiceError(
        stage,
        'invalid_response',
        getErrorMessage(stage, 'invalid_response'),
      );
    }
  } catch (error) {
    if (error instanceof WeatherServiceError) {
      throw error;
    }

    const code: WeatherErrorCode = isAbortError(error) ? 'timeout' : 'network';
    throw new WeatherServiceError(stage, code, getErrorMessage(stage, code));
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

export async function searchCities(name: string): Promise<City[]> {
  const query = name.trim();
  if (!query) {
    return [];
  }

  const url = new URL(GEOCODING_URL);
  url.searchParams.set('name', query);
  url.searchParams.set('count', String(MAX_CITY_RESULTS));
  url.searchParams.set('language', 'pt');

  const payload = await fetchJson(url, 'geocoding');
  if (!isRecord(payload)) {
    throw new WeatherServiceError(
      'geocoding',
      'invalid_response',
      getErrorMessage('geocoding', 'invalid_response'),
    );
  }

  if (payload.results === undefined) {
    return [];
  }

  if (!Array.isArray(payload.results)) {
    throw new WeatherServiceError(
      'geocoding',
      'invalid_response',
      getErrorMessage('geocoding', 'invalid_response'),
    );
  }

  return payload.results.slice(0, MAX_CITY_RESULTS).map(normalizeCity);
}

export async function getWeather(city: City): Promise<WeatherData> {
  const url = new URL(FORECAST_URL);
  url.searchParams.set('latitude', String(city.latitude));
  url.searchParams.set('longitude', String(city.longitude));
  url.searchParams.set('current', 'temperature_2m,weather_code');
  url.searchParams.set(
    'daily',
    'temperature_2m_min,temperature_2m_max,weather_code,precipitation_probability_max,precipitation_sum',
  );
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', String(FORECAST_DAYS));
  url.searchParams.set('temperature_unit', 'celsius');

  const payload = await fetchJson(url, 'weather');
  return normalizeWeatherData(payload, city);
}
