import { memo } from 'react';
import { formatTemperature } from '../lib/temperature';
import type { Unit, WeatherData } from '../types/weather';
import WeatherIcon from './WeatherIcon';

interface CurrentWeatherProps {
  data: WeatherData;
  unit: Unit;
}

function formatObservedAt(observedAt: string | undefined, timezone: string): string {
  if (!observedAt) {
    return 'Não disponível';
  }

  const observedDate = new Date(observedAt);
  if (Number.isNaN(observedDate.getTime())) {
    return 'Não disponível';
  }

  try {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: timezone,
    }).format(observedDate);
  } catch {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(observedDate);
  }
}

function CurrentWeather({ data, unit }: CurrentWeatherProps) {
  const { city, current, forecast } = data;
  const today = forecast[0];

  return (
    <section
      aria-labelledby="current-weather-heading"
      className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-glass backdrop-blur-md"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-accent-400">Agora em</p>
          <h2 className="mt-1 text-3xl font-bold text-white" id="current-weather-heading">
            {city.name}
          </h2>
          <p className="mt-1 text-white/60">
            {city.region ? `${city.region}, ` : ''}
            {city.country}
          </p>
        </div>
        <WeatherIcon
          accessibleLabel={current.accessibleLabel}
          code={current.weatherCode}
          size="large"
        />
      </div>

      <div className="mt-6 flex items-end gap-3">
        <span className="text-7xl font-bold leading-none tracking-tight text-white">
          {formatTemperature(current.temperatureCelsius, unit)}
        </span>
        <p className="mb-2 text-lg text-white/70">{current.condition}</p>
      </div>

      <dl aria-label="Métricas atuais" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric
          label="Mínima hoje"
          value={today ? formatTemperature(today.minimumCelsius, unit) : 'Não disponível'}
        />
        <Metric
          label="Máxima hoje"
          value={today ? formatTemperature(today.maximumCelsius, unit) : 'Não disponível'}
        />
        <Metric
          label="Precipitação"
          value={
            today?.precipitationMm !== undefined ? `${today.precipitationMm} mm` : 'Não disponível'
          }
        />
        <Metric label="Observado às" value={formatObservedAt(current.observedAt, city.timezone)} />
      </dl>
    </section>
  );
}

interface MetricProps {
  label: string;
  value: string;
}

function Metric({ label, value }: MetricProps) {
  return (
    <div className="rounded-lg bg-black/10 p-3">
      <dt className="text-xs text-white/50">{label}</dt>
      <dd className="mt-1 font-semibold text-white">{value}</dd>
    </div>
  );
}

export default memo(CurrentWeather);
