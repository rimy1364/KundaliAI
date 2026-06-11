"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { GoogleButton } from "./GoogleButton";
import { createClient } from "@/lib/supabase/client";

const passwordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const magicLinkSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";
  const supabase = createClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { email: "", password: "" },
  });

  const magicLinkForm = useForm<z.infer<typeof magicLinkSchema>>({
    resolver: zodResolver(magicLinkSchema),
    defaultValues: { email: "" },
  });

  async function onPasswordSubmit(values: z.infer<typeof passwordSchema>) {
    setIsSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword(values);
    setIsSubmitting(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    router.push(redirect);
    router.refresh();
  }

  async function onMagicLinkSubmit(values: z.infer<typeof magicLinkSchema>) {
    setIsSubmitting(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: values.email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setIsSubmitting(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setMagicLinkSent(true);
  }

  return (
    <Card className="border-kundali-border bg-kundali-card">
      <CardHeader>
        <CardTitle className="font-display text-2xl text-kundali-text">Welcome back</CardTitle>
        <CardDescription>Log in to view your Kundalis and continue your readings.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <GoogleButton disabled={isSubmitting} />

        <div className="flex items-center gap-3">
          <Separator className="flex-1 bg-kundali-border" />
          <span className="text-xs uppercase text-kundali-muted">or</span>
          <Separator className="flex-1 bg-kundali-border" />
        </div>

        <Tabs defaultValue="password">
          <TabsList className="grid w-full grid-cols-2 bg-kundali-bg">
            <TabsTrigger value="password">Password</TabsTrigger>
            <TabsTrigger value="magic-link">Magic Link</TabsTrigger>
          </TabsList>

          <TabsContent value="password" className="mt-4">
            <Form {...passwordForm}>
              <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                <FormField
                  control={passwordForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-kundali-text">Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="you@example.com"
                          className="border-kundali-border bg-kundali-bg text-kundali-text"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={passwordForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-kundali-text">Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          className="border-kundali-border bg-kundali-bg text-kundali-text"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-kundali-gold text-kundali-bg hover:bg-kundali-gold/90"
                >
                  Log in
                </Button>
              </form>
            </Form>
          </TabsContent>

          <TabsContent value="magic-link" className="mt-4">
            {magicLinkSent ? (
              <p className="text-sm text-kundali-muted">
                Check your inbox for a magic link to sign in.
              </p>
            ) : (
              <Form {...magicLinkForm}>
                <form onSubmit={magicLinkForm.handleSubmit(onMagicLinkSubmit)} className="space-y-4">
                  <FormField
                    control={magicLinkForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-kundali-text">Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="you@example.com"
                            className="border-kundali-border bg-kundali-bg text-kundali-text"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-kundali-gold text-kundali-bg hover:bg-kundali-gold/90"
                  >
                    Send magic link
                  </Button>
                </form>
              </Form>
            )}
          </TabsContent>
        </Tabs>

        <p className="text-center text-sm text-kundali-muted">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-kundali-gold hover:underline">
            Sign up
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
