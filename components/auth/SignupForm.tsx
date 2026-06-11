"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

const signupSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export function SignupForm() {
  const router = useRouter();
  const supabase = createClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  async function onSubmit(values: z.infer<typeof signupSchema>) {
    setIsSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { name: values.name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setIsSubmitting(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    if (data.session) {
      router.push("/dashboard");
      router.refresh();
      return;
    }

    setConfirmationSent(true);
  }

  return (
    <Card className="border-kundali-border bg-kundali-card">
      <CardHeader>
        <CardTitle className="font-display text-2xl text-kundali-text">Create your account</CardTitle>
        <CardDescription>Generate your first Kundali in under a minute.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {confirmationSent ? (
          <p className="text-sm text-kundali-muted">
            We&apos;ve sent a confirmation link to your email. Follow it to finish creating your
            account.
          </p>
        ) : (
          <>
            <GoogleButton disabled={isSubmitting} />

            <div className="flex items-center gap-3">
              <Separator className="flex-1 bg-kundali-border" />
              <span className="text-xs uppercase text-kundali-muted">or</span>
              <Separator className="flex-1 bg-kundali-border" />
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-kundali-text">Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Your name"
                          className="border-kundali-border bg-kundali-bg text-kundali-text"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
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
                  control={form.control}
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
                  Create account
                </Button>
              </form>
            </Form>
          </>
        )}

        <p className="text-center text-sm text-kundali-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-kundali-gold hover:underline">
            Log in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
