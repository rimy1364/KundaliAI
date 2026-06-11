import Link from "next/link";
import type { Metadata } from "next";
import { Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KundaliCard } from "@/components/kundali/KundaliCard";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Dashboard — Kundali AI",
};

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: kundalis } = await supabase
    .from("kundalis")
    .select("id, name, dob, tob, pob, is_primary, chart_json")
    .eq("user_id", user!.id)
    .order("is_primary", { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-kundali-text">Your Kundalis</h1>
          <p className="text-sm text-kundali-muted">
            Generate and explore Vedic birth charts for yourself and others.
          </p>
        </div>
        <Button asChild className="bg-kundali-gold text-kundali-bg hover:bg-kundali-gold/90">
          <Link href="/dashboard/new">
            <Plus className="h-4 w-4" />
            New Kundali
          </Link>
        </Button>
      </div>

      {kundalis && kundalis.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kundalis.map((kundali) => (
            <KundaliCard key={kundali.id} kundali={kundali} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-kundali-border bg-kundali-card/50 py-20 text-center">
          <Sparkles className="h-8 w-8 text-kundali-gold" />
          <div className="space-y-1">
            <p className="font-display text-xl text-kundali-text">No Kundalis yet</p>
            <p className="text-sm text-kundali-muted">
              Create your first birth chart to get started.
            </p>
          </div>
          <Button asChild className="bg-kundali-gold text-kundali-bg hover:bg-kundali-gold/90">
            <Link href="/dashboard/new">
              <Plus className="h-4 w-4" />
              Create Your Kundali
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
