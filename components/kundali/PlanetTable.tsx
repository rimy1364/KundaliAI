import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  PLANET_ORDER,
  SIGN_GLYPHS,
  PLANET_NAMES_HI,
  SIGN_NAMES_HI,
  NAKSHATRA_NAMES_HI,
  type ChartLanguage,
} from "@/lib/astrology/constants";
import type { KundaliChart } from "@/lib/astrology/types";

interface PlanetTableProps {
  chart: KundaliChart;
  language?: ChartLanguage;
}

function formatDegree(degree: number) {
  const wholeDeg = Math.floor(degree);
  const minutes = Math.floor((degree - wholeDeg) * 60);
  return `${wholeDeg}°${minutes.toString().padStart(2, "0")}'`;
}

export function PlanetTable({ chart, language = "en" }: PlanetTableProps) {
  const isHindi = language === "hi";

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-kundali-border hover:bg-transparent">
          <TableHead className="text-kundali-muted">{isHindi ? "ग्रह" : "Planet"}</TableHead>
          <TableHead className="text-kundali-muted">{isHindi ? "राशि" : "Sign"}</TableHead>
          <TableHead className="text-kundali-muted">{isHindi ? "अंश" : "Degree"}</TableHead>
          <TableHead className="text-kundali-muted">{isHindi ? "भाव" : "House"}</TableHead>
          <TableHead className="text-kundali-muted">{isHindi ? "नक्षत्र" : "Nakshatra"}</TableHead>
          <TableHead className="text-kundali-muted text-right">
            {isHindi ? "स्थिति" : "Status"}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {PLANET_ORDER.map((planetName) => {
          const planet = chart.planets[planetName];
          if (!planet) return null;
          return (
            <TableRow key={planetName} className="border-kundali-border">
              <TableCell className="font-display font-medium text-kundali-text">
                {isHindi ? PLANET_NAMES_HI[planetName] : planetName}
              </TableCell>
              <TableCell className="text-kundali-text">
                <span className="mr-1">{SIGN_GLYPHS[planet.sign]}</span>
                {isHindi ? SIGN_NAMES_HI[planet.sign] : planet.sign}
              </TableCell>
              <TableCell className="text-kundali-text">{formatDegree(planet.degree)}</TableCell>
              <TableCell className="text-kundali-text">{planet.house}</TableCell>
              <TableCell className="text-kundali-text">
                {isHindi ? NAKSHATRA_NAMES_HI[planet.nakshatra] ?? planet.nakshatra : planet.nakshatra}{" "}
                <span className="text-kundali-muted">P{planet.nakshatraPada}</span>
              </TableCell>
              <TableCell className="text-right">
                {planet.isRetrograde ? (
                  <Badge variant="destructive">{isHindi ? "वक्री" : "Retrograde"}</Badge>
                ) : (
                  <Badge variant="secondary">{isHindi ? "मार्गी" : "Direct"}</Badge>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
