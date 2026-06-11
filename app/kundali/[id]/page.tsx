import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CalendarDays, MapPin, Moon, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { KundaliWorkspace } from "@/components/kundali/KundaliWorkspace";
import { DeleteKundaliButton } from "@/components/kundali/DeleteKundaliButton";
import { SIGN_GLYPHS } from "@/lib/astrology/constants";
import { createClient } from "@/lib/supabase/server";

interface KundaliPageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: KundaliPageProps): Promise<Metadata> {
  const supabase = createClient();
  const { data: kundali } = await supabase
    .from("kundalis")
    .select("name")
    .eq("id", params.id)
    .single();

  return { title: kundali ? `${kundali.name} — Kundali AI` : "Kundali — Kundali AI" };
}

export default async function KundaliPage({ params }: KundaliPageProps) {
  const supabase = createClient();

  const { data: kundali } = await supabase
    .from("kundalis")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!kundali) {
    notFound();
  }

  const { data: messages } = await supabase
    .from("messages")
    .select("id, role, content")
    .eq("kundali_id", params.id)
    .order("created_at", { ascending: true });

  const chart = kundali.chart_json;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-3xl text-kundali-text">{kundali.name}</h1>
            {kundali.is_primary && <Badge className="bg-kundali-gold text-kundali-bg">Primary</Badge>}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-kundali-muted">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" />
              {kundali.dob} &middot; {kundali.tob}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {kundali.pob}
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5 text-kundali-gold" />
              Lagna: {SIGN_GLYPHS[chart.lagna.sign]} {chart.lagna.sign}
            </span>
            <span className="flex items-center gap-1.5">
              <Moon className="h-3.5 w-3.5 text-kundali-amethyst" />
              Moon: {SIGN_GLYPHS[chart.planets.Moon.sign]} {chart.planets.Moon.sign}
            </span>
          </div>
        </div>
        <DeleteKundaliButton kundaliId={kundali.id} name={kundali.name} redirectTo="/dashboard" />
      </div>

      <KundaliWorkspace chart={chart} kundaliId={kundali.id} initialMessages={messages ?? []} />
    </div>
  );
}
