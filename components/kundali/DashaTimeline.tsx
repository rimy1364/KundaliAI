import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { VIMSHOTTARI_YEARS, PLANET_NAMES_HI, type ChartLanguage } from "@/lib/astrology/constants";
import type { KundaliChart, PlanetName } from "@/lib/astrology/types";

interface DashaTimelineProps {
  chart: KundaliChart;
  language?: ChartLanguage;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function DashaTimeline({ chart, language = "en" }: DashaTimelineProps) {
  const { currentDasha, dashaSequence } = chart;
  const totalYears = VIMSHOTTARI_YEARS[currentDasha.lord];
  const progress = Math.max(
    0,
    Math.min(100, ((totalYears - currentDasha.yearsRemaining) / totalYears) * 100)
  );
  const isHindi = language === "hi";
  const lordName = (lord: PlanetName) => (isHindi ? PLANET_NAMES_HI[lord] : lord);
  const mahadashaLabel = isHindi ? "महादशा" : "Mahadasha";
  const antardashaLabel = isHindi ? "अंतर्दशा" : "Antardasha";

  return (
    <div className="space-y-4">
      <Card className="border-kundali-border bg-kundali-card">
        <CardHeader>
          <CardTitle className="font-display text-kundali-text">
            {isHindi ? "वर्तमान दशा" : "Current Dasha"}
          </CardTitle>
          <CardDescription>
            {lordName(currentDasha.lord)} {mahadashaLabel} &mdash; {lordName(currentDasha.antardasha.lord)}{" "}
            {antardashaLabel}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-display text-lg text-kundali-gold">
                {lordName(currentDasha.lord)} {mahadashaLabel}
              </p>
              <p className="text-sm text-kundali-muted">
                {formatDate(currentDasha.startDate)} &ndash; {formatDate(currentDasha.endDate)}
              </p>
            </div>
            <Badge variant="secondary">
              {currentDasha.yearsRemaining.toFixed(1)} {isHindi ? "वर्ष शेष" : "yrs remaining"}
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />

          <div className="rounded-lg border border-kundali-border bg-kundali-bg/40 p-3">
            <p className="font-medium text-kundali-text">
              {lordName(currentDasha.antardasha.lord)} {antardashaLabel}
            </p>
            <p className="text-sm text-kundali-muted">
              {formatDate(currentDasha.antardasha.startDate)} &ndash;{" "}
              {formatDate(currentDasha.antardasha.endDate)}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-kundali-border bg-kundali-card">
        <CardHeader>
          <CardTitle className="font-display text-kundali-text">
            {isHindi ? "विंशोत्तरी दशा क्रम" : "Vimshottari Dasha Sequence"}
          </CardTitle>
          <CardDescription>
            {isHindi ? "जीवनभर की महादशा अवधियाँ" : "Mahadasha periods across the lifetime"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-72 pr-4">
            <ul className="space-y-2">
              {dashaSequence.map((period, i) => {
                const isCurrent = period.lord === currentDasha.lord && period.startDate === currentDasha.startDate;
                return (
                  <li
                    key={`${period.lord}-${i}`}
                    className={`flex items-center justify-between rounded-md border px-3 py-2 text-sm ${
                      isCurrent
                        ? "border-kundali-gold bg-kundali-gold/10 text-kundali-text"
                        : "border-kundali-border text-kundali-muted"
                    }`}
                  >
                    <span className="font-medium">{lordName(period.lord)}</span>
                    <span>
                      {formatDate(period.startDate)} &ndash; {formatDate(period.endDate)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
