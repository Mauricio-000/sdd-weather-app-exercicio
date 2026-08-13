import { useState } from 'react';
import CurrentWeather from './components/CurrentWeather';
import ForecastList from './components/ForecastList';
import SearchBar from './components/SearchBar';
import EmptyState from './components/states/EmptyState';
import ErrorState from './components/states/ErrorState';
import LoadingState from './components/states/LoadingState';
import UnitToggle from './components/UnitToggle';
import { MOCK_WEATHER } from './mocks/weatherData';
import type { Unit } from './types/weather';

type AppStatus = 'success' | 'loading' | 'error' | 'empty';
const appStatuses: AppStatus[] = ['success', 'loading', 'error', 'empty'];

function getInitialStatus(): AppStatus {
  if (typeof window === 'undefined') {
    return 'success';
  }

  const statusParam = new URLSearchParams(window.location.search).get('status');
  if (statusParam && appStatuses.includes(statusParam as AppStatus)) {
    return statusParam as AppStatus;
  }

  return 'success';
}

function App() {
  const [unit, setUnit] = useState<Unit>('celsius');
  const [status, setStatus] = useState<AppStatus>(getInitialStatus);
  const [, setLastSearch] = useState('');

  function handleSearch(query: string) {
    setLastSearch(query);
  }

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

        <SearchBar onSearch={handleSearch} />

        <div
          className="mt-4 flex items-center gap-2 text-sm"
          role="group"
          aria-label="Estado da tela"
        >
          <span className="text-white/60">Estado:</span>
          <select
            aria-label="Selecionar estado da tela"
            className="rounded-md border border-white/10 bg-night-800 px-2 py-1 text-white"
            onChange={(event) => setStatus(event.target.value as AppStatus)}
            value={status}
          >
            {appStatuses.map((screenStatus) => (
              <option key={screenStatus} value={screenStatus}>
                {screenStatus}
              </option>
            ))}
          </select>
        </div>

        <main className="mt-8">
          {status === 'loading' && <LoadingState />}
          {status === 'error' && <ErrorState onRetry={() => undefined} />}
          {status === 'empty' && <EmptyState />}
          {status === 'success' && (
            <>
              <CurrentWeather data={MOCK_WEATHER} unit={unit} />
              <ForecastList data={MOCK_WEATHER} unit={unit} />
            </>
          )}
        </main>

        <footer className="mt-10 border-t border-white/10 pt-5 text-sm text-white/50">
          Dados meteorológicos por Open-Meteo.
        </footer>
      </div>
    </div>
  );
}

export default App;
