"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Moon, LogOut, Plus, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";

interface HeaderProps {
  user?: {
    email?: string | null;
    name?: string | null;
  } | null;
}

export function Header({ user }: HeaderProps) {
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const initials = (user?.name || user?.email || "?").trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-50 border-b border-kundali-border bg-kundali-bg/80 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2">
          <Moon className="h-5 w-5 text-kundali-gold" />
          <span className="font-display text-xl font-semibold text-kundali-text">Kundali AI</span>
        </Link>

        {user ? (
          <nav className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="text-kundali-text hover:bg-kundali-card">
              <Link href="/dashboard">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="border-kundali-gold/40 text-kundali-gold hover:bg-kundali-gold/10 hover:text-kundali-gold">
              <Link href="/dashboard/new">
                <Plus className="h-4 w-4" />
                New Kundali
              </Link>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar className="h-8 w-8 border border-kundali-border">
                    <AvatarFallback className="bg-kundali-card text-kundali-gold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 border-kundali-border bg-kundali-card text-kundali-text">
                <DropdownMenuItem asChild className="cursor-pointer focus:bg-kundali-bg">
                  <Link href="/dashboard" className="truncate text-xs text-kundali-muted">
                    {user.email}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-kundali-border" />
                <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer focus:bg-kundali-bg">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
        ) : (
          <nav className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="text-kundali-text hover:bg-kundali-card">
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild size="sm" className="bg-kundali-gold text-kundali-bg hover:bg-kundali-gold/90">
              <Link href="/signup">Sign up</Link>
            </Button>
          </nav>
        )}
      </div>
    </header>
  );
}
