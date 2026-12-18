// Helpers for showing search matches.

/**
 * A short piece of `text` that starts a little before the first match, so the matched words are
 * visible in a one- or two-line preview: "…before the FlatList keys". Matching ignores case.
 */
export function makeSnippet(text: string, query: string, before: number = 24): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  const q = query.trim().toLowerCase();
  if (q === '') return flat;
  const index = flat.toLowerCase().indexOf(q);
  if (index <= before) return flat;
  // Start at a word boundary so the snippet does not begin halfway through a word.
  let start = index - before;
  const space = flat.indexOf(' ', start);
  if (space !== -1 && space < index) start = space + 1;
  return `…${flat.slice(start)}`;
}
