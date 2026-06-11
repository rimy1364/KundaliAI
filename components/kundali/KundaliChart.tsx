import {
  SIGNS,
  PLANET_ABBREVIATIONS,
  PLANET_ABBREVIATIONS_HI,
  PLANET_ORDER,
  type ChartLanguage,
} from "@/lib/astrology/constants";
import type { KundaliChart as KundaliChartData } from "@/lib/astrology/types";

interface KundaliChartProps {
  chart: KundaliChartData;
  className?: string;
  language?: ChartLanguage;
}

// Key SVG coordinates for the 400x400 North Indian diamond layout
const TL = [0, 0];
const TR = [400, 0];
const BR = [400, 400];
const BL = [0, 400];
const TOP_MID = [200, 0];
const RIGHT_MID = [400, 200];
const BOTTOM_MID = [200, 400];
const LEFT_MID = [0, 200];
const CENTER = [200, 200];
const Q1 = [100, 100]; // upper-left quarter point
const Q2 = [300, 100]; // upper-right quarter point
const Q3 = [300, 300]; // lower-right quarter point
const Q4 = [100, 300]; // lower-left quarter point

const HOUSE_POLYGONS: Record<number, number[][]> = {
  1: [TOP_MID, Q2, CENTER, Q1],
  2: [TL, TOP_MID, Q1],
  3: [TL, LEFT_MID, Q1],
  4: [LEFT_MID, Q1, CENTER, Q4],
  5: [BL, LEFT_MID, Q4],
  6: [BL, BOTTOM_MID, Q4],
  7: [BOTTOM_MID, Q4, CENTER, Q3],
  8: [BR, BOTTOM_MID, Q3],
  9: [BR, RIGHT_MID, Q3],
  10: [RIGHT_MID, Q3, CENTER, Q2],
  11: [TR, RIGHT_MID, Q2],
  12: [TR, TOP_MID, Q2],
};

// Centroid positions for the rashi number (top of cell)
const SIGN_LABEL_POS: Record<number, [number, number]> = {
  1: [200, 45],
  2: [100, 33],
  3: [33, 100],
  4: [100, 155],
  5: [33, 300],
  6: [100, 367],
  7: [200, 355],
  8: [300, 367],
  9: [367, 300],
  10: [300, 155],
  11: [367, 100],
  12: [300, 33],
};

// Centroid positions for the planet cluster (center of cell)
const PLANET_LABEL_POS: Record<number, [number, number]> = {
  1: [200, 110],
  2: [100, 50],
  3: [50, 100],
  4: [110, 200],
  5: [50, 300],
  6: [100, 350],
  7: [200, 290],
  8: [300, 350],
  9: [350, 300],
  10: [290, 200],
  11: [350, 100],
  12: [300, 50],
};

function polygonPoints(points: number[][]) {
  return points.map(([x, y]) => `${x},${y}`).join(" ");
}

export function KundaliChart({ chart, className, language = "en" }: KundaliChartProps) {
  const abbreviations = language === "hi" ? PLANET_ABBREVIATIONS_HI : PLANET_ABBREVIATIONS;
  const retrogradeMarker = language === "hi" ? "(व)" : "(R)";

  const planetsByHouse: Record<number, string[]> = {};
  for (const planetName of PLANET_ORDER) {
    const planet = chart.planets[planetName];
    if (!planet) continue;
    const abbr = abbreviations[planetName];
    const label = planet.isRetrograde ? `${abbr}${retrogradeMarker}` : abbr;
    (planetsByHouse[planet.house] ??= []).push(label);
  }

  return (
    <svg
      viewBox="0 0 400 400"
      className={className ?? "h-full w-full"}
      role="img"
      aria-label="Vedic birth chart (North Indian style)"
    >
      <rect
        x={1}
        y={1}
        width={398}
        height={398}
        className="fill-kundali-card stroke-kundali-gold"
        strokeWidth={2}
      />

      {Object.entries(HOUSE_POLYGONS).map(([houseNum, points]) => (
        <polygon
          key={houseNum}
          points={polygonPoints(points)}
          className="fill-transparent stroke-kundali-gold/60"
          strokeWidth={1}
        />
      ))}

      {Array.from({ length: 12 }, (_, i) => i + 1).map((houseNum) => {
        const houseInfo = chart.houses[houseNum - 1];
        const signNumber = SIGNS.indexOf(houseInfo.sign) + 1;
        const [signX, signY] = SIGN_LABEL_POS[houseNum];
        const [planetX, planetY] = PLANET_LABEL_POS[houseNum];
        const planetLabels = planetsByHouse[houseNum] ?? [];

        return (
          <g key={houseNum}>
            <text
              x={signX}
              y={signY}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-kundali-muted font-display text-[11px]"
            >
              {signNumber}
            </text>
            {planetLabels.map((label, i) => (
              <text
                key={label}
                x={planetX}
                y={planetY + i * 16 - ((planetLabels.length - 1) * 16) / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-kundali-text text-[13px] font-medium"
              >
                {label}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
