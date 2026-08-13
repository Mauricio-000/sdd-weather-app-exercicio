function EmptyState() {
  return (
    <div
      aria-live="polite"
      className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center text-white/70"
      role="status"
    >
      Nenhuma cidade encontrada. Tente outra busca.
    </div>
  );
}

export default EmptyState;
