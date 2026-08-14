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
  countryCode: 'BR',
  region: 'São Paulo',
  latitude: -23.5475,
  longitude: -46.6361,
  timezone: 'America/Sao_Paulo',
};

const weatherResponse = {
  current: {
    time: '2026-08-13T10:00',
    temperature_2m: 21.4,
    weather_code: 2,
  },
  daily: {
    time: ['2026-08-13', '2026-08-14', '2026-08-15', '2026-08-16', '2026-08-17'],
    temperature_2m_min: [16.1, 15.8, 17, 18.2, 19],
    temperature_2m_max: [24, 23.5, 25.1, 26, 27.2],
    weather_code: [2, 61, 3, 80, 1],
    precipitation_probability_max: [20, 70, 10, 60, 5],
    precipitation_sum: [0, 4.2, 0, 2.1, 0],
  },
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('weatherService', () => {
  it('retorna vazio sem chamar fetch quando a busca está vazia', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(searchCities('   ')).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('busca e normaliza até cinco cidades em pt-BR', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [
            {
              id: city.id,
              name: city.name,
              country: city.country,
              country_code: city.countryCode,
              admin1: city.region,
              latitude: city.latitude,
              longitude: city.longitude,
              timezone: city.timezone,
            },
          ],
        }),
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(searchCities(' São Paulo ')).resolves.toEqual([city]);

    const requestUrl = new URL(fetchMock.mock.calls[0][0] as URL);
    expect(requestUrl.searchParams.get('name')).toBe('São Paulo');
    expect(requestUrl.searchParams.get('count')).toBe('5');
    expect(requestUrl.searchParams.get('language')).toBe('pt');
  });

  it('retorna vazio quando o geocoding não encontra cidades', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ results: [] })),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(searchCities('Cidade inexistente')).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('normaliza o clima para cinco dias e os nomes acessíveis WMO', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify(weatherResponse))),
    );

    const weather = await getWeather(city);

    expect(weather.current).toMatchObject({
      temperatureCelsius: 21.4,
      condition: 'Parcialmente nublado',
      accessibleLabel: 'Ícone de céu parcialmente nublado',
    });
    expect(weather.forecast).toHaveLength(5);
    expect(weather.forecast[1]).toMatchObject({
      condition: 'Chuva',
      accessibleLabel: 'Ícone de chuva',
      precipitationProbabilityPercent: 70,
      precipitationMm: 4.2,
    });
  });

  it('rejeita respostas com menos de cinco dias', async () => {
    const incompleteResponse = {
      ...weatherResponse,
      daily: {
        ...weatherResponse.daily,
        time: weatherResponse.daily.time.slice(0, 4),
      },
    };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify(incompleteResponse))),
    );

    await expect(getWeather(city)).rejects.toMatchObject({
      name: 'WeatherServiceError',
      stage: 'weather',
      code: 'invalid_response',
    } satisfies Partial<WeatherServiceError>);
  });

  it('converte falhas de rede em erro de domínio compreensível', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(searchCities('Recife')).rejects.toMatchObject({
      name: 'WeatherServiceError',
      stage: 'geocoding',
      code: 'network',
      message: 'Não foi possível buscar as cidades. Verifique sua conexão e tente novamente.',
    } satisfies Partial<WeatherServiceError>);
  });

  it('mapeia resposta HTTP não-ok de geocoding para erro tipado', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 500 })));

    await expect(searchCities('Recife')).rejects.toMatchObject({
      name: 'WeatherServiceError',
      stage: 'geocoding',
      code: 'unknown',
      message: 'Não foi possível buscar as cidades. Verifique sua conexão e tente novamente.',
    } satisfies Partial<WeatherServiceError>);
  });

  it('mapeia resposta HTTP não-ok de forecast para erro tipado', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(getWeather(city)).rejects.toMatchObject({
      name: 'WeatherServiceError',
      stage: 'weather',
      code: 'unknown',
      message: 'Não foi possível consultar o clima. Verifique sua conexão e tente novamente.',
    } satisfies Partial<WeatherServiceError>);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('mapeia AbortError para timeout com mensagem amigável', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue({ name: 'AbortError' }));

    await expect(searchCities('Recife')).rejects.toMatchObject({
      name: 'WeatherServiceError',
      stage: 'geocoding',
      code: 'timeout',
      message: 'A busca de cidades demorou mais que o esperado. Tente novamente.',
    } satisfies Partial<WeatherServiceError>);
  });

  it('aborta uma requisição pendente após 10 segundos e limpa o timeout', async () => {
    vi.useFakeTimers();
    let requestSignal: AbortSignal | undefined;
    const fetchMock = vi.fn(
      (_url: URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          requestSignal = init?.signal ?? undefined;
          requestSignal?.addEventListener(
            'abort',
            () => reject(new DOMException('A requisição foi abortada.', 'AbortError')),
            { once: true },
          );
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const request = searchCities('Recife');
    const timeoutError = expect(request).rejects.toMatchObject({
      name: 'WeatherServiceError',
      stage: 'geocoding',
      code: 'timeout',
      message: 'A busca de cidades demorou mais que o esperado. Tente novamente.',
    } satisfies Partial<WeatherServiceError>);

    expect(requestSignal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(9_999);
    expect(requestSignal?.aborted).toBe(false);

    await vi.advanceTimersByTimeAsync(1);

    expect(requestSignal?.aborted).toBe(true);
    await timeoutError;
    expect(vi.getTimerCount()).toBe(0);
  });
});
