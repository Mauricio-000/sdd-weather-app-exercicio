function dateKey(date: Date, timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: timezone,
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function toMiddayUtc(date: string): Date | null {
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(Date.UTC(year, month - 1, day, 12));
}

export function formatForecastDate(date: string, timezone: string, referenceDate = new Date()): string {
  const normalizedDate = toMiddayUtc(date);
  if (!normalizedDate || Number.isNaN(normalizedDate.getTime())) return date;

  try {
    const today = dateKey(referenceDate, timezone);
    const tomorrow = dateKey(new Date(referenceDate.getTime() + 86_400_000), timezone);
    if (date === today) return 'Hoje';
    if (date === tomorrow) return 'Amanhã';
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'short', day: '2-digit', month: 'short', timeZone: timezone,
    }).format(normalizedDate);
  } catch {
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'short', day: '2-digit', month: 'short', timeZone: 'UTC',
    }).format(normalizedDate);
  }
}