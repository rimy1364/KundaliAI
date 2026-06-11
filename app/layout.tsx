import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kundali AI — Vedic Astrology, Powered by AI",
  description:
    "Generate your precise Vedic birth chart and explore it through conversation with an AI-powered Jyotishi. For guidance and reflection only.",
  metadataBase: new URL("https://kundali-ai.app"),
  openGraph: {
    title: "Kundali AI",
    description:
      "The ancient science of Jyotish, powered by AI. Generate your Vedic birth chart and chat with an AI astrologer.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <Toaster theme="dark" />
      </body>
    </html>
  );
}
