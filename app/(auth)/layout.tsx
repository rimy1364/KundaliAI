import Link from "next/link";
import { Moon } from "lucide-react";
import { StarfieldBackground } from "@/components/layout/StarfieldBackground";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-kundali-bg px-4 py-12">
      <StarfieldBackground />
      <Link href="/" className="relative mb-8 flex items-center gap-2">
        <Moon className="h-6 w-6 text-kundali-gold" />
        <span className="font-display text-2xl font-semibold text-kundali-text">Kundali AI</span>
      </Link>
      <div className="relative w-full max-w-md">{children}</div>
    </div>
  );
}
