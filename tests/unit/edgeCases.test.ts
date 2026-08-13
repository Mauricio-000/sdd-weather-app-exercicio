import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getWeather,
  searchCities,
  type WeatherServiceError,
} from '../../src/services/weatherService';
import type { City } from '../../src/types/weather';

const city: City = {
  id: 3448439,
  name: 'São Paulo',
  country: 'Brasil',
  latitude: -23.5475,
  longitude: -46.6361,
  timezone: 'America/Sao_Paulo',
};

const daily = {
  time: ['2026-08-13', '2026-08-14', '2026-08-15', '2026-08-16', '2026-08-17'],
  temperature_2m_min: [16, 15, 17, 18, 19],
  temperature_2m_max: [24, 23, 25, 26, 27],
  weather_code: [2, 61, 3, 80, 1],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('weatherService edge cases', () => {
  it('usa fallback para código WMO desconhecido no clima atual e na previsão', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            current: { temperature_2m: 21, weather_code: 999 },
            daily: { ...daily, weather_code: [999, 61, 3, 80, 1] },
          }),
        ),
      ),
    );

    const weather = await getWeather(city);

    expect(weather.current).toMatchObject({
      condition: 'Condição meteorológica não disponível',
      accessibleLabel: 'Ícone de condição meteorológica não disponível',
    });
    expect(weather.forecast[0]).toMatchObject({
      condition: 'Condição meteorológica não disponível',
      accessibleLabel: 'Ícone de condição meteorológica não disponível',
      weatherCode: 999,
    });
  });

  it('rejeita resposta de geocoding com results inválido', async () => {
    const payload = { results: null };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(payload))));

    await expect(searchCities('Recife')).rejects.toMatchObject({
      name: 'WeatherServiceError',
      stage: 'geocoding',
      code: 'invalid_response',
    } satisfies Partial<WeatherServiceError>);
  });

  it('omite campos opcionais ausentes sem inventar valores', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            current: { temperature_2m: 21, weather_code: 2 },
            daily,
          }),
        ),
      ),
    );

    const weather = await getWeather(city);

    expect(weather.current).not.toHaveProperty('observedAt');
    expect(weather.forecast[0]).not.toHaveProperty('precipitationProbabilityPercent');
    expect(weather.forecast[0]).not.toHaveProperty('precipitationMm');
  });

  it('aceita nomes de cidade com acentos, hífens e apóstrofos sem quebrar a consulta', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ results: [] })));
    vi.stubGlobal('fetch', fetchMock);

    await expect(searchCities("São José dos Campos-SP / L'Aquila")).resolves.toEqual([]);

    const requestUrl = new URL(fetchMock.mock.calls[0][0] as URL);
    expect(requestUrl.searchParams.get('name')).toBe("São José dos Campos-SP / L'Aquila");
  });

  it('mapeia HTTP 429 do geocoding para rate_limit com mensagem de retry', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 429 })));

    await expect(searchCities('Recife')).rejects.toMatchObject({
      name: 'WeatherServiceError',
      stage: 'geocoding',
      code: 'rate_limit',
      message:
        'O serviço meteorológico está temporariamente indisponível. Tente novamente em instantes.',
    } satisfies Partial<WeatherServiceError>);
  });

  it('mapeia HTTP 429 do forecast para rate_limit com mensagem de retry', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 429 })));

    await expect(getWeather(city)).rejects.toMatchObject({
      name: 'WeatherServiceError',
      stage: 'weather',
      code: 'rate_limit',
      message:
        'O serviço meteorológico está temporariamente indisponível. Tente novamente em instantes.',
    } satisfies Partial<WeatherServiceError>);
  });
});