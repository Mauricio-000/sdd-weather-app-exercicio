export interface City {
  id: number;
  name: string;
  country: string;
  countryCode?: string;
  region?: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface CurrentWeather {
  temperatureCelsius: number;
  condition: string;
  weatherCode: number;
  observedAt?: string;
  accessibleLabel: string;
}

export interface ForecastDay {
  date: string;
  minimumCelsius: number;
  maximumCelsius: number;
  condition: string;
  weatherCode: number;
  precipitationProbabilityPercent?: number;
  precipitationMm?: number;
  accessibleLabel: string;
}

export interface WeatherData {
  city: City;
  current: CurrentWeather;
  forecast: ForecastDay[];
  fetchedAt: string;
}

export type Unit = 'celsius' | 'fahrenheit';

export type WeatherLoading =
  | { stage: 'geocoding' }
  | { stage: 'weather'; cityName: string };

export type WeatherErrorStage = 'geocoding' | 'weather';

export type WeatherErrorCode =
  | 'network'
  | 'timeout'
  | 'rate_limit'
  | 'invalid_response'
  | 'unknown';

export interface WeatherError {
  stage: WeatherErrorStage;
  code: WeatherErrorCode;
  message: string;
}
