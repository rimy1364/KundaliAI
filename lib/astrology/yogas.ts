import { EXALTATION, OWN_SIGNS, SIGN_LORDS, SIGNS } from "./constants";
import type { Dosha, HouseInfo, Planet, PlanetName, Yoga, ZodiacSign } from "./types";

type Planets = Record<PlanetName, Planet>;

/** House number (1-12) of `target` counted from `from`, inclusive. */
function houseDistance(fromHouse: number, targetHouse: number): number {
  return ((targetHouse - fromHouse + 12) % 12) + 1;
}

export function detectYogas(planets: Planets, lagnaSignIndex: number, houses: HouseInfo[]): Yoga[] {
  const yogas: Yoga[] = [];

  // 1. Gaj Kesari Yoga — Jupiter in a kendra (1, 4, 7, 10) counted from the Moon.
  const moonToJupiter = houseDistance(planets.Moon.house, planets.Jupiter.house);
  if ([1, 4, 7, 10].includes(moonToJupiter)) {
    yogas.push({
      name: "Gaj Kesari Yoga",
      description:
        "Jupiter sits in a kendra (angular house) from the Moon, granting wisdom, reputation, and resilience.",
      severity: "benefic",
    });
  }

  // 2. Budhaditya Yoga — Sun and Mercury in the same house.
  if (planets.Sun.house === planets.Mercury.house) {
    yogas.push({
      name: "Budhaditya Yoga",
      description:
        "Sun and Mercury are conjunct, sharpening intellect, communication, and analytical ability.",
      severity: "benefic",
    });
  }

  // 3. Hamsa Yoga — Jupiter in its own sign or exalted, placed in a kendra from the Lagna.
  const jupiterSign = planets.Jupiter.sign;
  const jupiterIsStrong =
    OWN_SIGNS.Jupiter?.includes(jupiterSign) ||
    (EXALTATION.Jupiter?.sign === jupiterSign);
  const jupiterFromLagna = houseDistance(1, planets.Jupiter.house);
  if (jupiterIsStrong && [1, 4, 7, 10].includes(jupiterFromLagna)) {
    yogas.push({
      name: "Hamsa Yoga",
      description:
        "Jupiter is powerfully placed in its own or exaltation sign within a kendra — a Pancha Mahapurusha yoga bestowing virtue and respect.",
      severity: "benefic",
    });
  }

  // 4. Raj Yoga — lords of the 9th and 10th houses (from Lagna) are conjunct.
  const ninthSign = houses[8].sign;
  const tenthSign = houses[9].sign;
  const ninthLord = SIGN_LORDS[SIGNS.indexOf(ninthSign)];
  const tenthLord = SIGN_LORDS[SIGNS.indexOf(tenthSign)];
  if (ninthLord !== tenthLord && planets[ninthLord].house === planets[tenthLord].house) {
    yogas.push({
      name: "Raj Yoga",
      description: `The lords of the 9th (${ninthLord}) and 10th (${tenthLord}) houses are conjunct, combining fortune with career success and authority.`,
      severity: "benefic",
    });
  }

  return yogas;
}

export function detectDoshas(
  planets: Planets,
  saturnTransitSignIndex: number
): Dosha[] {
  const doshas: Dosha[] = [];

  // 1. Mangal Dosha — Mars in house 1, 4, 7, 8, or 12 from the Lagna.
  const marsHouse = planets.Mars.house;
  if ([1, 4, 7, 8, 12].includes(marsHouse)) {
    doshas.push({
      name: "Mangal Dosha",
      description: `Mars occupies the ${ordinal(marsHouse)} house from the Lagna, a placement traditionally associated with friction in marriage and partnerships.`,
      severity: [1, 7, 8].includes(marsHouse) ? "major" : "minor",
    });
  }

  // 2. Kaal Sarp Dosha — all seven classical planets fall on one side of the Rahu-Ketu axis.
  const classicalPlanets: PlanetName[] = [
    "Sun",
    "Moon",
    "Mars",
    "Mercury",
    "Jupiter",
    "Venus",
    "Saturn",
  ];
  const rahuLon = planets.Rahu.longitude;
  const relativePositions = classicalPlanets.map(
    (name) => (planets[name].longitude - rahuLon + 360) % 360
  );
  const allOnOneSide =
    relativePositions.every((p) => p < 180) || relativePositions.every((p) => p > 180);
  if (allOnOneSide) {
    doshas.push({
      name: "Kaal Sarp Dosha",
      description:
        "All seven classical planets are hemmed between Rahu and Ketu, often indicating a life shaped by intense, karmic struggles followed by breakthroughs.",
      severity: "major",
    });
  }

  // 3. Shani Sade Sati — transiting Saturn in the 12th, 1st, or 2nd sign from the natal Moon.
  const moonSignIndex = planets.Moon.signIndex;
  const distanceFromMoon = (saturnTransitSignIndex - moonSignIndex + 12) % 12;
  if (distanceFromMoon === 11 || distanceFromMoon === 0 || distanceFromMoon === 1) {
    const phase =
      distanceFromMoon === 11 ? "rising" : distanceFromMoon === 0 ? "peak" : "setting";
    doshas.push({
      name: "Shani Sade Sati",
      description: `Transiting Saturn is in the ${phase} phase of Sade Sati relative to your natal Moon, a ~7.5-year cycle of restructuring, discipline, and long-term growth.`,
      severity: distanceFromMoon === 0 ? "major" : "minor",
    });
  }

  return doshas;
}

function ordinal(n: number): string {
  const suffixes = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${suffixes[(v - 20) % 10] ?? suffixes[v] ?? suffixes[0]}`;
}

// Re-exported for convenience where only the sign name is needed.
export function signOf(longitude: number): ZodiacSign {
  return SIGNS[Math.floor(((longitude % 360) + 360) % 360 / 30)];
}
