function LoadingState() {
  return (
    <div
      aria-live="polite"
      className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center text-white/80"
      role="status"
    >
      <span aria-hidden="true" className="mr-2 inline-block animate-pulse">
        ⏳
      </span>
      Carregando previsão...
    </div>
  );
}

export default LoadingState;
