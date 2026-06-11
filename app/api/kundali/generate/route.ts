import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateKundaliChart } from "@/lib/astrology/engine";

const bodySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
  time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time"),
  timeUnknown: z.boolean().optional(),
  placeOfBirth: z.string().trim().min(1, "Place of birth is required"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: z.string().min(1),
});

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const birth = parsed.data;
  // When the exact time is unknown, fall back to noon — a conventional
  // default that minimizes house-placement error for sun-sign-anchored charts.
  const tob = birth.timeUnknown ? "12:00" : birth.time;

  let chart;
  try {
    chart = generateKundaliChart({
      name: birth.name,
      date: birth.date,
      time: tob,
      latitude: birth.latitude,
      longitude: birth.longitude,
      timezone: birth.timezone,
      placeOfBirth: birth.placeOfBirth,
    });
  } catch (err) {
    console.error("Chart generation failed", err);
    return NextResponse.json({ error: "Failed to compute chart" }, { status: 500 });
  }

  const { count } = await supabase
    .from("kundalis")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  const isPrimary = (count ?? 0) === 0;

  const { data, error } = await supabase
    .from("kundalis")
    .insert({
      user_id: user.id,
      name: birth.name,
      dob: birth.date,
      tob,
      pob: birth.placeOfBirth,
      latitude: birth.latitude,
      longitude: birth.longitude,
      timezone: birth.timezone,
      chart_json: chart,
      is_primary: isPrimary,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("Failed to save kundali", error);
    return NextResponse.json({ error: "Failed to save kundali" }, { status: 500 });
  }

  return NextResponse.json({ id: data.id, chart });
}
