import { NextResponse } from "next/server";
import { find as findTimezone } from "geo-tz";

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "0");
  url.searchParams.set("limit", "5");
  url.searchParams.set("q", query);

  const response = await fetch(url.toString(), {
    headers: {
      "User-Agent": "KundaliAI/1.0 (https://kundali-ai.app)",
      "Accept-Language": "en",
    },
  });

  if (!response.ok) {
    return NextResponse.json({ results: [] }, { status: 502 });
  }

  const data: NominatimResult[] = await response.json();

  const results = data.map((item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    const timezones = findTimezone(lat, lng);

    return {
      displayName: item.display_name,
      lat,
      lng,
      timezone: timezones[0] ?? "UTC",
    };
  });

  return NextResponse.json({ results });
}
