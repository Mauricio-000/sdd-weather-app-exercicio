import { formatTemperature } from '../lib/temperature';
import type { ForecastDay, Unit } from '../types/weather';
import WeatherIcon from './WeatherIcon';

interface ForecastCardProps {
  day: ForecastDay;
  unit: Unit;
  timezone: string;
}

function toMiddayUtc(date: string): Date | null {
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) {
    return null;
  }

  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}

function formatDate(date: string, timezone: string): string {
  const normalizedDate = toMiddayUtc(date);
  if (!normalizedDate || Number.isNaN(normalizedDate.getTime())) {
    return date;
  }

  try {
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      timeZone: timezone,
    }).format(normalizedDate);
  } catch {
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      timeZone: 'UTC',
    }).format(normalizedDate);
  }
}

function ForecastCard({ day, unit, timezone }: ForecastCardProps) {
  const formattedDate = formatDate(day.date, timezone);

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

export default ForecastCard;
