import {
  NAKSHATRA_LORDS,
  NAKSHATRA_SPAN,
  VIMSHOTTARI_SEQUENCE,
  VIMSHOTTARI_YEARS,
} from "./constants";
import type { CurrentDasha, DashaPeriod, PlanetName } from "./types";

const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

function addYears(date: Date, years: number): Date {
  return new Date(date.getTime() + years * MS_PER_YEAR);
}

/**
 * Generates the Vimshottari Mahadasha sequence starting from the Moon's
 * birth nakshatra, including the partial "balance of dasha" at birth.
 * Generates enough periods to cover ~250 years so the current dasha can
 * always be located, regardless of how long ago the birth occurred.
 */
export function computeDashaSequence(
  moonLongitude: number,
  birthDate: Date
): DashaPeriod[] {
  const nakshatraIndex = Math.floor(moonLongitude / NAKSHATRA_SPAN) % 27;
  const startingLord = NAKSHATRA_LORDS[nakshatraIndex];
  const positionInNakshatra = moonLongitude % NAKSHATRA_SPAN;
  const fractionRemaining = 1 - positionInNakshatra / NAKSHATRA_SPAN;

  const sequence: DashaPeriod[] = [];
  let cursor = birthDate;
  let lordIndex = VIMSHOTTARI_SEQUENCE.indexOf(startingLord);

  // First (partial) Mahadasha = remaining balance of the birth nakshatra lord.
  const firstDuration = VIMSHOTTARI_YEARS[startingLord] * fractionRemaining;
  let periodEnd = addYears(cursor, firstDuration);
  sequence.push({
    lord: startingLord,
    startDate: cursor.toISOString(),
    endDate: periodEnd.toISOString(),
  });
  cursor = periodEnd;
  lordIndex = (lordIndex + 1) % 9;

  // Continue cycling through the 120-year sequence until ~250 years covered.
  const horizon = addYears(birthDate, 250);
  while (cursor.getTime() < horizon.getTime()) {
    const lord = VIMSHOTTARI_SEQUENCE[lordIndex];
    const duration = VIMSHOTTARI_YEARS[lord];
    periodEnd = addYears(cursor, duration);
    sequence.push({
      lord,
      startDate: cursor.toISOString(),
      endDate: periodEnd.toISOString(),
    });
    cursor = periodEnd;
    lordIndex = (lordIndex + 1) % 9;
  }

  return sequence;
}

/**
 * Determines the active Mahadasha and Antardasha as of `now`.
 */
export function computeCurrentDasha(
  dashaSequence: DashaPeriod[],
  now: Date = new Date()
): CurrentDasha {
  const nowMs = now.getTime();

  const mahadasha =
    dashaSequence.find(
      (p) => new Date(p.startDate).getTime() <= nowMs && nowMs < new Date(p.endDate).getTime()
    ) ?? dashaSequence[dashaSequence.length - 1];

  const mdStart = new Date(mahadasha.startDate);
  const mdEnd = new Date(mahadasha.endDate);
  const mdDurationYears = (mdEnd.getTime() - mdStart.getTime()) / MS_PER_YEAR;

  // Antardashas: 9-planet sequence starting from the Mahadasha lord itself,
  // each proportional to (planet years / 120) of the Mahadasha duration.
  const startIndex = VIMSHOTTARI_SEQUENCE.indexOf(mahadasha.lord);
  let antardashaCursor = mdStart;
  let antardasha: { lord: PlanetName; startDate: string; endDate: string } | null = null;

  for (let i = 0; i < 9; i++) {
    const lord = VIMSHOTTARI_SEQUENCE[(startIndex + i) % 9];
    const duration = (VIMSHOTTARI_YEARS[lord] / 120) * mdDurationYears;
    const adEnd = addYears(antardashaCursor, duration);

    if (
      (antardashaCursor.getTime() <= nowMs && nowMs < adEnd.getTime()) ||
      i === 8 // last antardasha catches any rounding overflow
    ) {
      antardasha = {
        lord,
        startDate: antardashaCursor.toISOString(),
        endDate: adEnd.toISOString(),
      };
      break;
    }

    antardashaCursor = adEnd;
  }

  const yearsRemaining = Math.max(0, (mdEnd.getTime() - nowMs) / MS_PER_YEAR);

  return {
    lord: mahadasha.lord,
    startDate: mahadasha.startDate,
    endDate: mahadasha.endDate,
    yearsRemaining: Math.round(yearsRemaining * 100) / 100,
    antardasha: antardasha!,
  };
}
