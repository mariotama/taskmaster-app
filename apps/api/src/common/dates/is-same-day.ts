/**
 * Tells if two moments fall on the same calendar day in a time zone
 * @param timeZone IANA name, such as Europe/Madrid
 */
export function isSameDay(a: Date, b: Date, timeZone: string): boolean {
  const format = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  return format.format(a) === format.format(b);
}
