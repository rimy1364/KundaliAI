"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChartLanguage } from "@/lib/astrology/constants";

interface LanguageToggleProps {
  language: ChartLanguage;
  onChange: (language: ChartLanguage) => void;
}

export function LanguageToggle({ language, onChange }: LanguageToggleProps) {
  return (
    <div className="inline-flex rounded-md border border-kundali-border bg-kundali-card p-0.5">
      {(["en", "hi"] as const).map((lang) => (
        <Button
          key={lang}
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => onChange(lang)}
          className={cn(
            "h-7 px-3 text-xs text-kundali-muted hover:bg-kundali-amethyst/10 hover:text-kundali-text",
            language === lang && "bg-kundali-gold text-kundali-bg hover:bg-kundali-gold/90 hover:text-kundali-bg"
          )}
        >
          {lang === "en" ? "EN" : "हिंदी"}
        </Button>
      ))}
    </div>
  );
}
