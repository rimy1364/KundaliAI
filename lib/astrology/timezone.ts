/**
 * Convert a local civil date/time in a given IANA timezone to its UTC
 * equivalent. Handles historical offsets (e.g. pre-1900 local mean time)
 * via the ICU timezone database built into Node's Intl implementation.
 */
export function localToUTC(
  year: number,
  month: number, // 1-12
  day: number,
  hour: number,
  minute: number,
  timeZone: string
): Date {
  // Initial guess: treat the local time as if it were UTC.
  let guess = Date.UTC(year, month - 1, day, hour, minute, 0);

  // Iterate to converge on the correct UTC instant: format the guess in the
  // target timezone, measure the difference from the desired local time,
  // and shift the guess accordingly. Two iterations is enough even across
  // DST boundaries.
  for (let i = 0; i < 2; i++) {
    const offsetMs = getOffsetMs(new Date(guess), timeZone);
    const desiredUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0) - offsetMs;
    if (desiredUtcMs === guess) break;
    guess = desiredUtcMs;
  }

  return new Date(guess);
}

/**
 * Returns the timezone offset (in ms, local minus UTC) that applies at the
 * given instant for the given IANA timezone.
 */
function getOffsetMs(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const parts = dtf.formatToParts(date);
  const map: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== "literal") {
      map[part.type] = parseInt(part.value, 10);
    }
  }

  // The "as if UTC" representation of the local wall-clock time.
  const asUTC = Date.UTC(
    map.year,
    map.month - 1,
    map.day,
    map.hour === 24 ? 0 : map.hour,
    map.minute,
    map.second
  );

  return asUTC - date.getTime();
}
