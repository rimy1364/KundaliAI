import Link from "next/link";
import { Sparkles, Clock3, Compass, MessageCircleHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Header } from "@/components/layout/Header";
import { StarfieldBackground } from "@/components/layout/StarfieldBackground";
import { createClient } from "@/lib/supabase/server";

const FEATURES = [
  {
    icon: Compass,
    title: "Precise Vedic Charts",
    description:
      "Sidereal (Lahiri) calculations powered by the Swiss Ephemeris — Lagna, planetary positions, nakshatras and houses computed to the minute.",
  },
  {
    icon: Clock3,
    title: "Vimshottari Dasha",
    description:
      "See your full Mahadasha and Antardasha timeline, with your current planetary period highlighted at a glance.",
  },
  {
    icon: Sparkles,
    title: "Yogas & Doshas",
    description:
      "Automatically detect classical yogas like Gaj Kesari and Raj Yoga, and doshas like Mangal Dosha and Kaal Sarp.",
  },
  {
    icon: MessageCircleHeart,
    title: "AI Jyotishi Chat",
    description:
      "Ask anything about your chart and get thoughtful, grounded answers from an AI that has read your full Kundali.",
  },
];

export default async function LandingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="relative min-h-screen overflow-hidden bg-kundali-bg">
      <StarfieldBackground />
      <Header user={user ? { email: user.email } : null} />

      <main className="relative">
        <section className="container flex flex-col items-center gap-6 py-24 text-center sm:py-32">
          <span className="rounded-full border border-kundali-gold/30 bg-kundali-gold/5 px-4 py-1 text-xs uppercase tracking-widest text-kundali-gold">
            Ancient wisdom, modern intelligence
          </span>
          <h1 className="font-display text-4xl font-semibold leading-tight text-kundali-text sm:text-6xl">
            Your Vedic birth chart,
            <br />
            <span className="text-kundali-gold">decoded by AI.</span>
          </h1>
          <p className="max-w-2xl text-balance text-base text-kundali-muted sm:text-lg">
            Generate a precise Kundali from your birth details and explore it through conversation
            with an AI astrologer trained on classical Jyotish texts.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="bg-kundali-gold text-kundali-bg hover:bg-kundali-gold/90"
            >
              <Link href={user ? "/dashboard" : "/signup"}>
                {user ? "Go to Dashboard" : "Get Your Free Kundali"}
              </Link>
            </Button>
            {!user && (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-kundali-border text-kundali-text hover:bg-kundali-card"
              >
                <Link href="/login">Log in</Link>
              </Button>
            )}
          </div>
          <p className="text-xs text-kundali-muted">
            For guidance and reflection only — not a substitute for professional advice.
          </p>
        </section>

        <section className="container grid gap-4 pb-24 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="border-kundali-border bg-kundali-card">
              <CardHeader>
                <feature.icon className="h-6 w-6 text-kundali-gold" />
                <CardTitle className="font-display text-lg text-kundali-text">
                  {feature.title}
                </CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </section>
      </main>

      <footer className="relative border-t border-kundali-border py-8">
        <div className="container flex flex-col items-center justify-between gap-2 text-sm text-kundali-muted sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Kundali AI. All rights reserved.</p>
          <p>Built with the Swiss Ephemeris &amp; Claude.</p>
        </div>
      </footer>
    </div>
  );
}
