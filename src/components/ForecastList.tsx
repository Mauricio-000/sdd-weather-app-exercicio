import { memo } from 'react';
import type { Unit, WeatherData } from '../types/weather';
import ForecastCard from './ForecastCard';

interface ForecastListProps {
  data: WeatherData;
  unit: Unit;
}

function ForecastList({ data, unit }: ForecastListProps) {
  const forecast = data.forecast.slice(0, 5);
  const dayCountLabel = `${forecast.length} ${forecast.length === 1 ? 'dia' : 'dias'}`;

  return (
    <section aria-labelledby="forecast-heading" className="mt-8">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-bold text-white" id="forecast-heading">
          Próximos dias
        </h2>
        <span className="text-sm text-white/50">{dayCountLabel}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {forecast.map((day) => (
          <ForecastCard day={day} key={day.date} timezone={data.city.timezone} unit={unit} />
        ))}
      </div>
    </section>
  );
}

export default memo(ForecastList);
