import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { KundaliChart, YogaSeverity } from "@/lib/astrology/types";
import { cn } from "@/lib/utils";

interface DoshaCardsProps {
  chart: KundaliChart;
}

const SEVERITY_STYLES: Record<YogaSeverity, string> = {
  benefic: "border-emerald-500/40 bg-emerald-500/10",
  minor: "border-kundali-amethyst/40 bg-kundali-amethyst/10",
  major: "border-red-500/40 bg-red-500/10",
};

const SEVERITY_BADGE: Record<YogaSeverity, "default" | "secondary" | "destructive"> = {
  benefic: "secondary",
  minor: "default",
  major: "destructive",
};

export function DoshaCards({ chart }: DoshaCardsProps) {
  const items = [
    ...chart.yogas.map((yoga) => ({ ...yoga, kind: "Yoga" as const })),
    ...chart.doshas.map((dosha) => ({ ...dosha, kind: "Dosha" as const })),
  ];

  if (items.length === 0) {
    return (
      <Card className="border-kundali-border bg-kundali-card">
        <CardHeader>
          <CardTitle className="font-display text-kundali-text">Yogas &amp; Doshas</CardTitle>
          <CardDescription>No significant yogas or doshas detected in this chart.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <Card
          key={item.name}
          className={cn("border bg-kundali-card", SEVERITY_STYLES[item.severity])}
        >
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="font-display text-base text-kundali-text">{item.name}</CardTitle>
              <Badge variant={SEVERITY_BADGE[item.severity]}>{item.kind}</Badge>
            </div>
            <CardDescription>{item.description}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
