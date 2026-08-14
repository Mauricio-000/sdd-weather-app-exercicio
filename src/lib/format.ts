function dateKey(date: Date, timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: timezone,
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function parseCivilDate(date: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;

  const [, year, month, day] = match;
  const parsedDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    parsedDate.getUTCFullYear() !== Number(year)
    || parsedDate.getUTCMonth() !== Number(month) - 1
    || parsedDate.getUTCDate() !== Number(day)
  ) return null;

  return parsedDate;
}

function nextCivilDate(date: string): string {
  const parsedDate = parseCivilDate(date);
  if (!parsedDate) return '';
  parsedDate.setUTCDate(parsedDate.getUTCDate() + 1);
  return parsedDate.toISOString().slice(0, 10);
}

export function formatForecastDate(date: string, timezone: string, referenceDate = new Date()): string {
  const normalizedDate = parseCivilDate(date);
  if (!normalizedDate || Number.isNaN(normalizedDate.getTime())) return date;

  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short', day: '2-digit', month: 'short', timeZone: 'UTC',
  }).format(normalizedDate);

  try {
    const today = dateKey(referenceDate, timezone);
    const tomorrow = nextCivilDate(today);
    if (date === today) return `Hoje, ${formattedDate}`;
    if (date === tomorrow) return `Amanhã, ${formattedDate}`;
    return formattedDate;
  } catch {
    return formattedDate;
  }
}

export function formatObservedAt(observedAt: string | undefined, timezone: string): string {
  if (!observedAt) return 'Não disponível';

  const localTime = /^\d{4}-\d{2}-\d{2}T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(observedAt);
  if (localTime) {
    const [, hour, minute] = localTime;
    if (Number(hour) < 24 && Number(minute) < 60) return `${hour}:${minute}`;
    return 'Não disponível';
  }

  const observedDate = new Date(observedAt);
  if (Number.isNaN(observedDate.getTime())) return 'Não disponível';

  try {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: timezone,
    }).format(observedDate);
  } catch {
    return 'Não disponível';
  }
}