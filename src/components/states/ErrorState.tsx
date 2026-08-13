interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

function ErrorState({
  message = 'Não foi possível carregar a previsão.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      aria-live="assertive"
      className="rounded-2xl border border-red-300/20 bg-red-400/10 p-8 text-center"
      role="alert"
    >
      <p className="font-semibold text-red-100">{message}</p>
      <button
        className="mt-4 rounded-md bg-red-400/80 px-4 py-2 font-semibold text-white focus:outline-none focus:ring-2 focus:ring-red-200"
        onClick={onRetry}
        type="button"
      >
        Tentar novamente
      </button>
    </div>
  );
}

export default ErrorState;
