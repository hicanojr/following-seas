/** Capitalize the first ASCII letter; leave digits, symbols, and acronyms untouched. */
export function capitalizeFirst(text: string): string {
  const first = text.charAt(0);
  if (first >= "a" && first <= "z") return first.toUpperCase() + text.slice(1);
  return text;
}