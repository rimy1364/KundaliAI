import { redirect } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { StarfieldBackground } from "@/components/layout/StarfieldBackground";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("name")
    .eq("id", user.id)
    .single();

  return (
    <div className="relative min-h-screen bg-kundali-bg">
      <StarfieldBackground />
      <Header user={{ email: user.email, name: profile?.name }} />
      <main className="container relative py-8">{children}</main>
    </div>
  );
}
