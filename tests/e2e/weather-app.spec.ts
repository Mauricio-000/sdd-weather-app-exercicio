import { expect, type Page, test } from '@playwright/test';

const city = {
  id: 3448439,
  name: 'São Paulo',
  country: 'Brasil',
  country_code: 'BR',
  admin1: 'São Paulo',
  latitude: -23.5475,
  longitude: -46.6361,
  timezone: 'America/Sao_Paulo',
};

const forecastPayload = {
  current: {
    temperature_2m: 21,
    weather_code: 2,
    time: '2026-08-13T10:00:00-03:00',
  },
  daily: {
    time: ['2026-08-13', '2026-08-14', '2026-08-15', '2026-08-16', '2026-08-17'],
    temperature_2m_min: [16, 15, 17, 18, 19],
    temperature_2m_max: [24, 23, 25, 26, 27],
    weather_code: [2, 61, 3, 80, 0],
    precipitation_probability_max: [20, 70, 10, 60, 5],
    precipitation_sum: [0, 4.2, 0, 2.1, 0],
  },
};

async function mockGeocoding(page: Page, results = [city]) {
  await page.route('https://geocoding-api.open-meteo.com/v1/search**', async (route) => {
    const requestUrl = new URL(route.request().url());
    expect(requestUrl.searchParams.get('count')).toBe('5');
    expect(requestUrl.searchParams.get('language')).toBe('pt');

    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ results }),
    });
  });
}

async function mockForecast(
  page: Page,
  onRequest?: (requestUrl: URL) => void,
) {
  await page.route('https://api.open-meteo.com/v1/forecast**', async (route) => {
    const requestUrl = new URL(route.request().url());
    onRequest?.(requestUrl);

    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify(forecastPayload),
    });
  });
}

test('permite buscar, ver clima e previsão e trocar para Fahrenheit', async ({ page }) => {
  await mockGeocoding(page);

  let resolveForecast: (() => void) | undefined;
  const forecastResponse = new Promise<void>((resolve) => {
    resolveForecast = resolve;
  });
  let forecastUrl: URL | undefined;

  await page.route('https://api.open-meteo.com/v1/forecast**', async (route) => {
    forecastUrl = new URL(route.request().url());
    await forecastResponse;
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify(forecastPayload),
    });
  });

  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Nome da cidade' }).fill('São Paulo');
  await page.getByRole('button', { name: 'Buscar' }).click();

  const cityButton = page.getByRole('button', { name: 'São Paulo, São Paulo, Brasil' });
  await expect(cityButton).toBeVisible();
  await cityButton.click();
  await expect(page.getByRole('status')).toContainText('Carregando previsão');

  expect(resolveForecast).toBeDefined();
  resolveForecast?.();

  await expect(page.getByRole('heading', { name: 'São Paulo' })).toBeVisible();
  await expect(page.getByText('21°')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Próximos dias' })).toBeVisible();
  await expect(page.getByText('5 dias')).toBeVisible();
  expect(forecastUrl?.searchParams.get('latitude')).toBe(String(city.latitude));
  expect(forecastUrl?.searchParams.get('longitude')).toBe(String(city.longitude));
  expect(forecastUrl?.searchParams.get('forecast_days')).toBe('5');

  await page.getByRole('button', { name: '°F' }).click();
  await expect(page.getByText('70°')).toBeVisible();
  await expect(page.getByRole('button', { name: '°F' })).toHaveAttribute('aria-pressed', 'true');
});

test('exibe o estado vazio quando a geocodificação não encontra cidades', async ({ page }) => {
  await mockGeocoding(page, []);

  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Nome da cidade' }).fill('Cidade inexistente');
  await page.getByRole('button', { name: 'Buscar' }).click();

  await expect(page.getByRole('status')).toHaveText(
    'Nenhuma cidade encontrada. Tente outra busca.',
  );
  await expect(page.getByRole('heading', { name: 'Próximos dias' })).toHaveCount(0);
});

test.describe('fluxo em viewport mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('mantém a busca e os dados meteorológicos utilizáveis no celular', async ({ page }) => {
    await mockGeocoding(page);
    await mockForecast(page);

    await page.goto('/');
    await expect(page.getByRole('searchbox', { name: 'Nome da cidade' })).toBeVisible();
    await page.getByRole('searchbox', { name: 'Nome da cidade' }).fill('São Paulo');
    await page.getByRole('button', { name: 'Buscar' }).click();
    await page.getByRole('button', { name: 'São Paulo, São Paulo, Brasil' }).click();

    await expect(page.getByRole('heading', { name: 'São Paulo' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Próximos dias' })).toBeVisible();
    await expect(page.getByText('5 dias')).toBeVisible();
  });
});
