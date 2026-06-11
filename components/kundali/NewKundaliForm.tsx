"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PlaceAutocomplete, type PlaceResult } from "./PlaceAutocomplete";

const formSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date"),
  time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Enter a valid time"),
  timeUnknown: z.boolean(),
  placeOfBirth: z.string().trim().min(1, "Place of birth is required"),
  latitude: z.number({ invalid_type_error: "Select a place from the suggestions" }),
  longitude: z.number({ invalid_type_error: "Select a place from the suggestions" }),
  timezone: z.string().min(1, "Select a place from the suggestions"),
});

type FormValues = z.infer<typeof formSchema>;

const STEPS = [
  { id: "name", title: "Who is this for?", fields: ["name"] as const },
  { id: "datetime", title: "Date & time of birth", fields: ["date", "time", "timeUnknown"] as const },
  { id: "place", title: "Place of birth", fields: ["placeOfBirth", "latitude", "longitude", "timezone"] as const },
  { id: "review", title: "Review & generate", fields: [] as const },
];

export function NewKundaliForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      date: "",
      time: "12:00",
      timeUnknown: false,
      placeOfBirth: "",
      latitude: NaN,
      longitude: NaN,
      timezone: "",
    },
  });

  const timeUnknown = form.watch("timeUnknown");
  const isLastStep = step === STEPS.length - 1;

  async function handleNext() {
    const fields = STEPS[step].fields;
    if (fields.length > 0) {
      const valid = await form.trigger(fields as unknown as (keyof FormValues)[]);
      if (!valid) return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function handleBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function onSubmit(values: FormValues) {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/kundali/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error?.formErrors?.[0] ?? data.error ?? "Failed to generate Kundali");
        setIsSubmitting(false);
        return;
      }

      toast.success("Kundali generated!");
      router.push(`/kundali/${data.id}`);
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  }

  const values = form.getValues();

  return (
    <Card className="border-kundali-border bg-kundali-card">
      <CardHeader className="space-y-4">
        <div>
          <CardTitle className="font-display text-2xl text-kundali-text">
            {STEPS[step].title}
          </CardTitle>
          <CardDescription>
            Step {step + 1} of {STEPS.length}
          </CardDescription>
        </div>
        <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5 bg-kundali-bg" />
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {step === 0 && (
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-kundali-text">Full name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Jawaharlal Nehru"
                        className="border-kundali-border bg-kundali-bg text-kundali-text"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {step === 1 && (
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-kundali-text">Date of birth</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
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
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-kundali-text">Time of birth</FormLabel>
                      <FormControl>
                        <Input
                          type="time"
                          disabled={timeUnknown}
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
                  name="timeUnknown"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel className="!mt-0 cursor-pointer text-sm font-normal text-kundali-muted">
                        I don&apos;t know my exact time of birth (defaults to noon)
                      </FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            )}

            {step === 2 && (
              <FormField
                control={form.control}
                name="placeOfBirth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-kundali-text">Place of birth</FormLabel>
                    <FormControl>
                      <PlaceAutocomplete
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Search for a city..."
                        onSelect={(place: PlaceResult) => {
                          form.setValue("placeOfBirth", place.displayName, { shouldValidate: true });
                          form.setValue("latitude", place.lat, { shouldValidate: true });
                          form.setValue("longitude", place.lng, { shouldValidate: true });
                          form.setValue("timezone", place.timezone, { shouldValidate: true });
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                    {form.formState.errors.timezone && (
                      <p className="text-[0.8rem] font-medium text-destructive">
                        {form.formState.errors.timezone.message}
                      </p>
                    )}
                  </FormItem>
                )}
              />
            )}

            {step === 3 && (
              <div className="space-y-3 rounded-lg border border-kundali-border bg-kundali-bg/40 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-kundali-muted">Name</span>
                  <span className="text-kundali-text">{values.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-kundali-muted">Date of birth</span>
                  <span className="text-kundali-text">{values.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-kundali-muted">Time of birth</span>
                  <span className="text-kundali-text">
                    {values.timeUnknown ? "Unknown (defaults to 12:00)" : values.time}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="shrink-0 text-kundali-muted">Place of birth</span>
                  <span className="text-right text-kundali-text">{values.placeOfBirth}</span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              {step > 0 ? (
                <Button type="button" variant="ghost" onClick={handleBack} className="text-kundali-text">
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
              ) : (
                <span />
              )}

              {isLastStep ? (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-kundali-gold text-kundali-bg hover:bg-kundali-gold/90"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  Generate Kundali
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="bg-kundali-gold text-kundali-bg hover:bg-kundali-gold/90"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
