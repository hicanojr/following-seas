/**
 * Per-user link accent. The stored value is only ever a key into this table;
 * the CSS comes from here, never from the database. Colors are chosen for
 * WCAG AA contrast on the sea mist page and on the dark page.
 */

export const ACCENTS = ["teal", "blue", "plum"] as const;
export type Accent = (typeof ACCENTS)[number];
export const DEFAULT_ACCENT: Accent = "teal";

export const ACCENT_LABEL: Record<Accent, string> = { teal: "Teal", blue: "Harbor blue", plum: "Plum" };

const LIGHT: Record<Accent, string> = { teal: "#0b6b67", blue: "#1d4f91", plum: "#6b3a7a" };
const DARK: Record<Accent, string> = { teal: "#5ed3c7", blue: "#8ab4f0", plum: "#d2a6e0" };

export function isAccent(value: unknown): value is Accent {
  return typeof value === "string" && (ACCENTS as readonly string[]).includes(value);
}

/** CSS that overrides --accent. Empty for the default, which globals.css already sets. */
export function accentCss(accent: Accent): string {
  if (accent === DEFAULT_ACCENT) return "";
  return `:root{--accent:${LIGHT[accent]}}@media (prefers-color-scheme:dark){:root{--accent:${DARK[accent]}}}`;
}
