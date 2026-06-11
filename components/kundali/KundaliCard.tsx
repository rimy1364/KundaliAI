"use client";

import { useRouter } from "next/navigation";
import { CalendarDays, MapPin, Moon, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DeleteKundaliButton } from "./DeleteKundaliButton";
import { SIGN_GLYPHS } from "@/lib/astrology/constants";
import type { Database } from "@/types/database";

type KundaliRow = Pick<
  Database["public"]["Tables"]["kundalis"]["Row"],
  "id" | "name" | "dob" | "tob" | "pob" | "is_primary" | "chart_json"
>;

export function KundaliCard({ kundali }: { kundali: KundaliRow }) {
  const router = useRouter();
  const lagna = kundali.chart_json.lagna;
  const moon = kundali.chart_json.planets.Moon;

  return (
    <Card
      onClick={() => router.push(`/kundali/${kundali.id}`)}
      className="h-full cursor-pointer border-kundali-border bg-kundali-card transition-colors hover:border-kundali-gold/40"
    >
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="font-display text-lg text-kundali-text">{kundali.name}</CardTitle>
          <div className="flex items-center gap-2">
            {kundali.is_primary && <Badge className="bg-kundali-gold text-kundali-bg">Primary</Badge>}
            <DeleteKundaliButton kundaliId={kundali.id} name={kundali.name} variant="icon" />
          </div>
        </div>
        <CardDescription className="space-y-1">
          <span className="flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5" />
            {kundali.dob} &middot; {kundali.tob}
          </span>
          <span className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5" />
            {kundali.pob}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-1">
        <div className="flex items-center gap-2 text-sm text-kundali-text">
          <Star className="h-3.5 w-3.5 text-kundali-gold" />
          <span>
            Lagna: {SIGN_GLYPHS[lagna.sign]} {lagna.sign}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-kundali-text">
          <Moon className="h-3.5 w-3.5 text-kundali-amethyst" />
          <span>
            Moon: {SIGN_GLYPHS[moon.sign]} {moon.sign}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
