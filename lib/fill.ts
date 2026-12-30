/** Fills {placeholders} in a text. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
}
