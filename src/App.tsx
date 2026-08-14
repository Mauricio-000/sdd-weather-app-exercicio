import { useState } from 'react';
import CurrentWeather from './components/CurrentWeather';
import ForecastList from './components/ForecastList';
import SearchBar from './components/SearchBar';
import EmptyState from './components/states/EmptyState';
import ErrorState from './components/states/ErrorState';
import LoadingState from './components/states/LoadingState';
import UnitToggle from './components/UnitToggle';
import { useWeather } from './hooks/useWeather';
import type { Unit } from './types/weather';

function App() {
  const [unit, setUnit] = useState<Unit>('celsius');
  const { status, loading, cities, weather, error, searchCity, selectCity, retry } = useWeather();

  const liveMessage =
    status === 'loading' && loading
      ? loading.stage === 'geocoding'
        ? 'Buscando cidades...'
        : `Carregando previsão para ${loading.cityName}...`
      : status === 'error'
        ? (error?.message ?? 'Não foi possível carregar a previsão.')
        : status === 'empty'
          ? 'Nenhuma cidade encontrada.'
          : '';

  return (
    <div className="min-h-screen bg-night-900 text-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-400">
              WeatherView
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
              Previsão sem complicação.
            </h1>
            <p className="mt-3 max-w-xl text-white/60">
              Condições atuais e os próximos cinco dias em um só lugar.
            </p>
          </div>
          <UnitToggle onUnitChange={setUnit} unit={unit} />
        </header>

        <SearchBar
          isLoading={status === 'loading' && loading?.stage === 'geocoding'}
          onSearch={searchCity}
        />

        <main aria-busy={status === 'loading'} className="mt-8">
          {/* Região live persistente: existe antes das mudanças para garantir o anúncio */}
          <div aria-live="polite" className="sr-only">
            {liveMessage}
          </div>
          {status === 'idle' && (
            <p className="text-center text-white/60">Pesquise uma cidade para ver a previsão.</p>
          )}
          {status === 'loading' && loading && <LoadingState loading={loading} />}
          {status === 'error' && (
            <ErrorState message={error?.message} onRetry={() => void retry()} />
          )}
          {status === 'empty' && <EmptyState />}
          {status === 'success' && cities.length > 0 && !weather && (
            <ul aria-label="Cidades encontradas" className="space-y-2">
              {cities.slice(0, 5).map((city) => (
                <li key={city.id}>
                  <button
                    className="w-full rounded-md border border-white/10 bg-white/5 px-4 py-3 text-left text-white transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-accent-400"
                    onClick={() => void selectCity(city)}
                    type="button"
                  >
                    {city.name}, {city.region ? `${city.region}, ` : ''}
                    {city.country}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {weather && (
            <>
              <CurrentWeather data={weather} unit={unit} />
              <ForecastList data={weather} unit={unit} />
            </>
          )}
        </main>

        <footer className="mt-10 border-t border-white/10 pt-5 text-sm text-white/50">
          Dados meteorológicos por{' '}
          <a
            className="text-accent-400 underline underline-offset-4 hover:text-white focus:outline-none focus:ring-2 focus:ring-accent-400"
            href="https://open-meteo.com/"
            rel="noreferrer"
            target="_blank"
          >
            Open-Meteo
          </a>
          .
        </footer>
      </div>
    </div>
  );
}

export default App;
