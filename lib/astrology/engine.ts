import sweph from "sweph";
import path from "path";
import {
  NAKSHATRAS,
  NAKSHATRA_SPAN,
  PADA_SPAN,
  PLANET_ORDER,
  SIGNS,
} from "./constants";
import { computeCurrentDasha, computeDashaSequence } from "./dasha";
import { detectDoshas, detectYogas } from "./yogas";
import { localToUTC } from "./timezone";
import type { BirthDetails, KundaliChart, Planet, PlanetName, ZodiacSign } from "./types";

const { constants: c } = sweph;

// Optional: drop Swiss Ephemeris .se1 data files into /ephe at the project
// root for higher precision. If absent, sweph transparently falls back to
// the built-in Moshier ephemeris (sub-arcsecond accuracy for 1800-2400 CE).
sweph.set_ephe_path(path.join(process.cwd(), "ephe"));
sweph.set_sid_mode(c.SE_SIDM_LAHIRI, 0, 0);

const CALC_FLAGS = c.SEFLG_SIDEREAL | c.SEFLG_SPEED | c.SEFLG_SWIEPH;

const SWE_PLANET_IDS: Record<Exclude<PlanetName, "Rahu" | "Ketu">, number> = {
  Sun: c.SE_SUN,
  Moon: c.SE_MOON,
  Mars: c.SE_MARS,
  Mercury: c.SE_MERCURY,
  Jupiter: c.SE_JUPITER,
  Venus: c.SE_VENUS,
  Saturn: c.SE_SATURN,
};

function normalizeDegrees(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function signFromLongitude(longitude: number): { sign: ZodiacSign; signIndex: number; degree: number } {
  const lon = normalizeDegrees(longitude);
  const signIndex = Math.floor(lon / 30);
  return { sign: SIGNS[signIndex], signIndex, degree: lon - signIndex * 30 };
}

function nakshatraFromLongitude(longitude: number): { nakshatra: string; nakshatraPada: number } {
  const lon = normalizeDegrees(longitude);
  const nakshatraIndex = Math.floor(lon / NAKSHATRA_SPAN) % 27;
  const positionInNakshatra = lon % NAKSHATRA_SPAN;
  const pada = Math.floor(positionInNakshatra / PADA_SPAN) + 1;
  return { nakshatra: NAKSHATRAS[nakshatraIndex], nakshatraPada: pada };
}

/** Julian Day (UT) for a given UTC instant. */
function julianDayUT(date: Date): number {
  const result = sweph.utc_to_jd(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
    c.SE_GREG_CAL
  );
  if (result.flag !== c.OK) {
    throw new Error(`Failed to compute Julian Day: ${result.error}`);
  }
  return result.data[1];
}

function calcPlanet(jdUT: number, name: Exclude<PlanetName, "Rahu" | "Ketu">, lagnaSignIndex: number): Planet {
  const result = sweph.calc_ut(jdUT, SWE_PLANET_IDS[name], CALC_FLAGS);
  if (result.flag === c.ERR) {
    throw new Error(`Failed to compute ${name}: ${result.error}`);
  }
  const longitude = normalizeDegrees(result.data[0]);
  const speed = result.data[3];
  const { sign, signIndex, degree } = signFromLongitude(longitude);
  const { nakshatra, nakshatraPada } = nakshatraFromLongitude(longitude);

  return {
    name,
    longitude,
    sign,
    signIndex,
    degree,
    house: ((signIndex - lagnaSignIndex + 12) % 12) + 1,
    isRetrograde: speed < 0,
    nakshatra,
    nakshatraPada,
  };
}

function calcRahuKetu(jdUT: number, lagnaSignIndex: number): { rahu: Planet; ketu: Planet } {
  const result = sweph.calc_ut(jdUT, c.SE_MEAN_NODE, CALC_FLAGS);
  if (result.flag === c.ERR) {
    throw new Error(`Failed to compute Rahu: ${result.error}`);
  }
  const rahuLongitude = normalizeDegrees(result.data[0]);
  const ketuLongitude = normalizeDegrees(rahuLongitude + 180);

  const rahuSign = signFromLongitude(rahuLongitude);
  const rahuNak = nakshatraFromLongitude(rahuLongitude);
  const ketuSign = signFromLongitude(ketuLongitude);
  const ketuNak = nakshatraFromLongitude(ketuLongitude);

  const rahu: Planet = {
    name: "Rahu",
    longitude: rahuLongitude,
    sign: rahuSign.sign,
    signIndex: rahuSign.signIndex,
    degree: rahuSign.degree,
    house: ((rahuSign.signIndex - lagnaSignIndex + 12) % 12) + 1,
    isRetrograde: true, // mean lunar nodes always regress
    nakshatra: rahuNak.nakshatra,
    nakshatraPada: rahuNak.nakshatraPada,
  };

  const ketu: Planet = {
    name: "Ketu",
    longitude: ketuLongitude,
    sign: ketuSign.sign,
    signIndex: ketuSign.signIndex,
    degree: ketuSign.degree,
    house: ((ketuSign.signIndex - lagnaSignIndex + 12) % 12) + 1,
    isRetrograde: true,
    nakshatra: ketuNak.nakshatra,
    nakshatraPada: ketuNak.nakshatraPada,
  };

  return { rahu, ketu };
}

/** Sidereal sign index of transiting Saturn at the given UTC instant. */
function saturnTransitSignIndex(jdUT: number): number {
  const result = sweph.calc_ut(jdUT, c.SE_SATURN, CALC_FLAGS);
  if (result.flag === c.ERR) {
    throw new Error(`Failed to compute transit Saturn: ${result.error}`);
  }
  return signFromLongitude(normalizeDegrees(result.data[0])).signIndex;
}

export function generateKundaliChart(birth: BirthDetails): KundaliChart {
  const [year, month, day] = birth.date.split("-").map(Number);
  const [hour, minute] = birth.time.split(":").map(Number);

  const birthDateUTC = localToUTC(year, month, day, hour, minute, birth.timezone);
  const jdUT = julianDayUT(birthDateUTC);

  // Ascendant (Lagna) via Placidus houses, sidereal (Lahiri).
  const housesResult = sweph.houses_ex2(jdUT, c.SEFLG_SIDEREAL, birth.latitude, birth.longitude, "P");
  if (housesResult.flag === c.ERR) {
    throw new Error(`Failed to compute houses: ${housesResult.error}`);
  }
  const ascendant = normalizeDegrees(housesResult.data.points[0]);
  const lagna = signFromLongitude(ascendant);

  // Planets — houses assigned via the whole-sign system (standard for Vedic
  // Parashari charts): house = sign offset from the Lagna sign.
  const planets = {} as Record<PlanetName, Planet>;
  for (const name of PLANET_ORDER) {
    if (name === "Rahu" || name === "Ketu") continue;
    planets[name] = calcPlanet(jdUT, name, lagna.signIndex);
  }
  const { rahu, ketu } = calcRahuKetu(jdUT, lagna.signIndex);
  planets.Rahu = rahu;
  planets.Ketu = ketu;

  // Whole-sign house cusps, starting from the Lagna sign.
  const houses = Array.from({ length: 12 }, (_, i) => ({
    sign: SIGNS[(lagna.signIndex + i) % 12],
    degree: i === 0 ? lagna.degree : 0,
  }));

  // Vimshottari Dasha
  const dashaSequence = computeDashaSequence(planets.Moon.longitude, birthDateUTC);
  const currentDasha = computeCurrentDasha(dashaSequence);

  // Yogas & Doshas
  const yogas = detectYogas(planets, lagna.signIndex, houses);
  const transitSaturnSign = saturnTransitSignIndex(julianDayUT(new Date()));
  const doshas = detectDoshas(planets, transitSaturnSign);

  return {
    lagna: { sign: lagna.sign, degree: lagna.degree, house: 1 },
    planets,
    houses,
    currentDasha,
    dashaSequence,
    yogas,
    doshas,
  };
}
