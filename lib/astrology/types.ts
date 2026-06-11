export type PlanetName =
  | "Sun"
  | "Moon"
  | "Mars"
  | "Mercury"
  | "Jupiter"
  | "Venus"
  | "Saturn"
  | "Rahu"
  | "Ketu";

export type ZodiacSign =
  | "Aries"
  | "Taurus"
  | "Gemini"
  | "Cancer"
  | "Leo"
  | "Virgo"
  | "Libra"
  | "Scorpio"
  | "Sagittarius"
  | "Capricorn"
  | "Aquarius"
  | "Pisces";

export interface Planet {
  name: PlanetName;
  longitude: number; // sidereal longitude 0-360
  sign: ZodiacSign;
  signIndex: number; // 0-11
  degree: number; // degree within sign 0-30
  house: number; // 1-12
  isRetrograde: boolean;
  nakshatra: string; // one of 27 nakshatras
  nakshatraPada: number; // 1-4
}

export interface DashaPeriod {
  lord: PlanetName;
  startDate: string;
  endDate: string;
}

export interface CurrentDasha {
  lord: PlanetName;
  startDate: string;
  endDate: string;
  yearsRemaining: number;
  antardasha: {
    lord: PlanetName;
    startDate: string;
    endDate: string;
  };
}

export type YogaSeverity = "benefic" | "minor" | "major";

export interface Yoga {
  name: string;
  description: string;
  severity: YogaSeverity;
}

export interface Dosha {
  name: string;
  description: string;
  severity: YogaSeverity;
}

export interface HouseInfo {
  sign: ZodiacSign;
  degree: number;
}

export interface KundaliChart {
  lagna: {
    sign: ZodiacSign;
    degree: number;
    house: 1;
  };
  planets: Record<PlanetName, Planet>;
  houses: HouseInfo[]; // 12 entries, index 0 = house 1
  currentDasha: CurrentDasha;
  dashaSequence: DashaPeriod[];
  yogas: Yoga[];
  doshas: Dosha[];
}

export interface BirthDetails {
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24h)
  timeUnknown?: boolean;
  latitude: number;
  longitude: number;
  timezone: string; // IANA timezone, e.g. "Asia/Kolkata"
  placeOfBirth: string;
}
