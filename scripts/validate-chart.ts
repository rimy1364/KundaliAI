/**
 * Smoke test for the astrology engine using Jawaharlal Nehru's birth data
 * (14 Nov 1889, 23:15 IST, Allahabad — 25.4358N, 81.8463E).
 *
 * Run with: npx tsx scripts/validate-chart.ts
 */
import { generateKundaliChart } from "../lib/astrology/engine";

const chart = generateKundaliChart({
  name: "Jawaharlal Nehru",
  date: "1889-11-14",
  time: "23:15",
  latitude: 25.4358,
  longitude: 81.8463,
  timezone: "Asia/Kolkata",
  placeOfBirth: "Allahabad, India",
});

console.log("=== Lagna ===");
console.log(`${chart.lagna.sign} ${chart.lagna.degree.toFixed(2)}°`);

console.log("\n=== Planets ===");
for (const planet of Object.values(chart.planets)) {
  console.log(
    `${planet.name.padEnd(8)} ${planet.sign.padEnd(11)} ${planet.degree
      .toFixed(2)
      .padStart(6)}°  House ${planet.house}  ${planet.nakshatra} Pada ${planet.nakshatraPada}${
      planet.isRetrograde ? "  (R)" : ""
    }`
  );
}

console.log("\n=== Houses (whole sign) ===");
chart.houses.forEach((h, i) => console.log(`House ${i + 1}: ${h.sign}`));

console.log("\n=== Current Dasha ===");
console.log(
  `${chart.currentDasha.lord} Mahadasha (${new Date(chart.currentDasha.startDate).toDateString()} - ${new Date(
    chart.currentDasha.endDate
  ).toDateString()}), ${chart.currentDasha.yearsRemaining} yrs remaining`
);
console.log(
  `  -> ${chart.currentDasha.antardasha.lord} Antardasha until ${new Date(
    chart.currentDasha.antardasha.endDate
  ).toDateString()}`
);

console.log("\n=== Dasha Sequence (first 9) ===");
chart.dashaSequence.slice(0, 9).forEach((d) =>
  console.log(`${d.lord.padEnd(8)} ${new Date(d.startDate).toDateString()} -> ${new Date(d.endDate).toDateString()}`)
);

console.log("\n=== Yogas ===");
if (chart.yogas.length === 0) console.log("None detected");
chart.yogas.forEach((y) => console.log(`${y.name} (${y.severity}): ${y.description}`));

console.log("\n=== Doshas ===");
if (chart.doshas.length === 0) console.log("None detected");
chart.doshas.forEach((d) => console.log(`${d.name} (${d.severity}): ${d.description}`));
