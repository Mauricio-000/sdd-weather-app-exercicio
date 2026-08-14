import type { WeatherLoading } from '../../types/weather';

interface LoadingStateProps {
  loading: WeatherLoading;
}

function LoadingState({ loading }: LoadingStateProps) {
  const message =
    loading.stage === 'geocoding'
      ? 'Buscando cidades...'
      : `Carregando previsão para ${loading.cityName}...`;

  return (
    <div
      aria-live="polite"
      className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center text-white/80"
      role="status"
    >
      <span aria-hidden="true" className="mr-2 inline-block animate-pulse">
        ⏳
      </span>
      {message}
    </div>
  );
}

export default LoadingState;
