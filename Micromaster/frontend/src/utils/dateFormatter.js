export function formatHumanDate(dateStr) {
  if (!dateStr) return '';
  try {
    const raw = String(dateStr).trim();
    const dateOnlyMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T00:00:00(?:\.\d+)?Z?$)/i);
    const d = dateOnlyMatch
      ? new Date(Number(dateOnlyMatch[1]), Number(dateOnlyMatch[2]) - 1, Number(dateOnlyMatch[3]))
      : new Date(raw);

    if (Number.isNaN(d.getTime())) {
      return raw.split('T')[0];
    }

    return d.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } catch (e) {
    return String(dateStr).split('T')[0];
  }
}
