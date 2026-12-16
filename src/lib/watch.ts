/**
 * Ship's watches by local hour, as kept at sea. Display only, used for the
 * greeting on the sign in page; nothing is stored or sent.
 */
export function watchName(hour: number): string {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  if (h < 4) return "Middle watch";
  if (h < 8) return "Morning watch";
  if (h < 12) return "Forenoon watch";
  if (h < 16) return "Afternoon watch";
  if (h < 18) return "First dog watch";
  if (h < 20) return "Last dog watch";
  return "First watch";
}

/** "Morning watch, Wednesday, December 16" from the device clock. */
export function logLine(now: Date, locale = "en-US"): string {
  const date = now.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" });
  return `${watchName(now.getHours())}, ${date}`;
}
