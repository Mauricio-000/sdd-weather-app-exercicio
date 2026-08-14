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

async function mockGeocoding(
  page: Page,
  results = [city],
  waitForResponse?: Promise<void>,
) {
  await page.route('https://geocoding-api.open-meteo.com/v1/search**', async (route) => {
    const requestUrl = new URL(route.request().url());
    expect(requestUrl.searchParams.get('count')).toBe('5');
    expect(requestUrl.searchParams.get('language')).toBe('pt');

    await waitForResponse;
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
  let resolveGeocoding: (() => void) | undefined;
  const geocodingResponse = new Promise<void>((resolve) => {
    resolveGeocoding = resolve;
  });
  await mockGeocoding(page, [city], geocodingResponse);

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
  const searchInput = page.getByRole('searchbox', { name: 'Nome da cidade' });
  await searchInput.fill('São Paulo');
  await searchInput.press('Enter');
  await expect(page.getByRole('status')).toContainText('Buscando cidades...');
  await expect(searchInput).toBeFocused();

  expect(resolveGeocoding).toBeDefined();
  resolveGeocoding?.();

  const cityButton = page.getByRole('button', { name: 'São Paulo, São Paulo, Brasil' });
  await expect(cityButton).toBeVisible();
  await expect(searchInput).toBeFocused();
  await cityButton.click();
  await expect(page.getByRole('status')).toContainText(
    'Carregando previsão para São Paulo...',
  );

  expect(resolveForecast).toBeDefined();
  resolveForecast?.();

  await expect(page.getByRole('heading', { name: 'São Paulo' })).toBeVisible();
  await expect(page.locator('main')).not.toBeFocused();
  await expect(page.getByText('21 °C')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Próximos dias' })).toBeVisible();
  await expect(page.getByText('5 dias')).toBeVisible();
  expect(forecastUrl?.searchParams.get('latitude')).toBe(String(city.latitude));
  expect(forecastUrl?.searchParams.get('longitude')).toBe(String(city.longitude));
  expect(forecastUrl?.searchParams.get('forecast_days')).toBe('5');

  await page.getByRole('button', { name: '°F' }).click();
  await expect(page.getByText('70 °F')).toBeVisible();
  await expect(page.getByRole('button', { name: '°F' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('link', { name: 'Open-Meteo' })).toHaveAttribute(
    'href',
    'https://open-meteo.com/',
  );
});

test('orienta a busca vazia, associa a mensagem ao campo e mantém o foco', async ({ page }) => {
  await page.goto('/');

  const searchInput = page.getByRole('searchbox', { name: 'Nome da cidade' });
  await searchInput.focus();
  await searchInput.press('Enter');

  await expect(page.getByRole('alert')).toHaveText(
    'Informe o nome de uma cidade para buscar.',
  );
  await expect(searchInput).toHaveAttribute('aria-describedby', 'city-search-guidance');
  await expect(searchInput).toHaveAttribute('aria-invalid', 'true');
  await expect(searchInput).toBeFocused();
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

test('repete o geocoding após falha e conclui a consulta com sucesso', async ({ page }) => {
  let geocodingRequests = 0;
  let forecastRequests = 0;

  await page.route('https://geocoding-api.open-meteo.com/v1/search**', async (route) => {
    geocodingRequests += 1;

    if (geocodingRequests === 1) {
      await route.fulfill({ status: 503 });
      return;
    }

    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ results: [city] }),
    });
  });
  await mockForecast(page, () => {
    forecastRequests += 1;
  });

  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Nome da cidade' }).fill('São Paulo');
  await page.getByRole('button', { name: 'Buscar' }).click();

  await expect(page.getByRole('alert')).toContainText('Não foi possível buscar as cidades.');
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await page.getByRole('button', { name: 'São Paulo, São Paulo, Brasil' }).click();

  await expect(page.getByRole('heading', { name: 'São Paulo' })).toBeVisible();
  expect(geocodingRequests).toBe(2);
  expect(forecastRequests).toBe(1);
});

test('repete o forecast após falha sem refazer o geocoding e conclui com sucesso', async ({
  page,
}) => {
  let geocodingRequests = 0;
  let forecastRequests = 0;

  await page.route('https://geocoding-api.open-meteo.com/v1/search**', async (route) => {
    geocodingRequests += 1;
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ results: [city] }),
    });
  });
  await page.route('https://api.open-meteo.com/v1/forecast**', async (route) => {
    forecastRequests += 1;

    if (forecastRequests === 1) {
      await route.fulfill({ status: 503 });
      return;
    }

    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify(forecastPayload),
    });
  });

  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Nome da cidade' }).fill('São Paulo');
  await page.getByRole('button', { name: 'Buscar' }).click();
  await page.getByRole('button', { name: 'São Paulo, São Paulo, Brasil' }).click();

  await expect(page.getByRole('alert')).toContainText('Não foi possível consultar o clima.');
  await page.getByRole('button', { name: 'Tentar novamente' }).click();

  await expect(page.getByRole('heading', { name: 'São Paulo' })).toBeVisible();
  expect(geocodingRequests).toBe(1);
  expect(forecastRequests).toBe(2);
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
