import { memo } from 'react';
import { formatTemperature } from '../lib/temperature';
import { formatForecastDate } from '../lib/format';
import type { ForecastDay, Unit } from '../types/weather';
import WeatherIcon from './WeatherIcon';

interface ForecastCardProps {
  day: ForecastDay;
  unit: Unit;
  timezone: string;
}

function ForecastCard({ day, unit, timezone }: ForecastCardProps) {
  const formattedDate = formatForecastDate(day.date, timezone);

  return (
    <article
      aria-label={`Previsão para ${formattedDate}`}
      className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-md"
    >
      <p className="text-sm font-semibold capitalize text-white">{formattedDate}</p>
      <div className="my-4 flex justify-center">
        <WeatherIcon accessibleLabel={day.accessibleLabel} code={day.weatherCode} />
      </div>
      <p className="text-center text-sm text-white/70">{day.condition}</p>
      <div className="mt-4 flex items-center justify-between gap-2 text-sm">
        <span className="font-semibold text-white">
          {formatTemperature(day.maximumCelsius, unit)}
        </span>
        <span className="text-white/50">{formatTemperature(day.minimumCelsius, unit)}</span>
      </div>
      <p className="mt-3 text-xs text-accent-400">
        {day.precipitationProbabilityPercent !== undefined
          ? `${day.precipitationProbabilityPercent}% de chuva`
          : 'Chuva não disponível'}
      </p>
    </article>
  );
}

export default memo(ForecastCard);
