"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KundaliChart } from "./KundaliChart";
import { PlanetTable } from "./PlanetTable";
import { DashaTimeline } from "./DashaTimeline";
import { DoshaCards } from "./DoshaCards";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { LanguageToggle } from "./LanguageToggle";
import type { ChatMessage } from "@/components/chat/MessageBubble";
import type { ChartLanguage } from "@/lib/astrology/constants";
import type { KundaliChart as KundaliChartData } from "@/lib/astrology/types";

interface KundaliWorkspaceProps {
  chart: KundaliChartData;
  kundaliId: string;
  initialMessages: ChatMessage[];
}

export function KundaliWorkspace({ chart, kundaliId, initialMessages }: KundaliWorkspaceProps) {
  const [language, setLanguage] = useState<ChartLanguage>("en");
  const isHindi = language === "hi";

  return (
    <Tabs defaultValue="chart" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList className="flex flex-wrap justify-start gap-1 bg-kundali-card">
          <TabsTrigger value="chart">{isHindi ? "कुंडली" : "Chart"}</TabsTrigger>
          <TabsTrigger value="planets">{isHindi ? "ग्रह" : "Planets"}</TabsTrigger>
          <TabsTrigger value="dasha">{isHindi ? "दशा" : "Dasha"}</TabsTrigger>
          <TabsTrigger value="yogas">{isHindi ? "योग व दोष" : "Yogas & Doshas"}</TabsTrigger>
          <TabsTrigger value="chat">{isHindi ? "एआई से पूछें" : "Ask AI"}</TabsTrigger>
        </TabsList>
        <LanguageToggle language={language} onChange={setLanguage} />
      </div>

      <TabsContent value="chart">
        <div className="mx-auto max-w-md rounded-xl border border-kundali-border bg-kundali-card p-4">
          <KundaliChart chart={chart} language={language} />
        </div>
      </TabsContent>

      <TabsContent value="planets">
        <div className="overflow-x-auto rounded-xl border border-kundali-border bg-kundali-card p-2">
          <PlanetTable chart={chart} language={language} />
        </div>
      </TabsContent>

      <TabsContent value="dasha">
        <DashaTimeline chart={chart} language={language} />
      </TabsContent>

      <TabsContent value="yogas">
        <DoshaCards chart={chart} />
      </TabsContent>

      <TabsContent value="chat" forceMount className="data-[state=inactive]:hidden">
        <div className="h-[28rem] rounded-xl border border-kundali-border bg-kundali-card p-4 sm:h-[32rem]">
          <ChatInterface kundaliId={kundaliId} initialMessages={initialMessages} />
        </div>
      </TabsContent>
    </Tabs>
  );
}
