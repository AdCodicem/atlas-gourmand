/**
 * The pseudo-locale — French run through a funhouse mirror: every letter accented, every string
 * lengthened by a third and bracketed. Nobody reads it; it is there so that a word left in plain
 * text stands out at a glance (it isn't pseudo-localized), and so that a layout too tight for a
 * longer language breaks now rather than in German later.
 *
 * Interpolations (`{{count}}`), nesting (`$t(…)`), tags (`<b>`) and the journal's marks
 * (`[[ref|words]]`, `{{ref|words}}` — only their words are changed; `[[oven:180]]` whole) are left alone.
 */

/** The pseudo-locale's language code: a private-use region on French, so it falls back to French. */
export const PSEUDO = "fr-XA";

const ACCENTED: Record<string, string> = {
  a: "à", b: "ƀ", c: "ç", d: "ð", e: "é", f: "ƒ", g: "ĝ", h: "ĥ", i: "î", j: "ĵ", k: "ķ", l: "ļ",
  m: "ɱ", n: "ñ", o: "ô", p: "þ", q: "ǫ", r: "ŕ", s: "š", t: "ţ", u: "û", v: "ṽ", w: "ŵ", x: "ẋ",
  y: "ý", z: "ž", A: "À", B: "Ɓ", C: "Ç", D: "Ð", E: "É", F: "Ƒ", G: "Ĝ", H: "Ĥ", I: "Î", J: "Ĵ",
  K: "Ķ", L: "Ļ", M: "Ṁ", N: "Ñ", O: "Ô", P: "Þ", Q: "Ǫ", R: "Ŕ", S: "Š", T: "Ţ", U: "Û", V: "Ṽ",
  W: "Ŵ", X: "Ẋ", Y: "Ý", Z: "Ž",
}; // prettier-ignore

/** What must survive untouched: interpolations, nestings, tags, and a mark's ref. */
const PROTECTED =
  /(\[\[oven:\d+\]\]|\{\{[^}|]+\}\}|\$t\([^)]*\)|<[^>]+>|\[\[[^\]|]+\||\{\{[a-z0-9-]+\|)/g;

const mirror = (text: string) => text.replace(/[a-zA-Z]/g, (c) => ACCENTED[c] ?? c);

/**
 * Words mirrored as they are inside a longer pseudo-localized text — accented, but neither padded
 * nor bracketed: what a mark's words (`[[ref|words]]`) become, and what a word spliced into a
 * sentence (a unit, a size) must become to read as pseudo-localized among its neighbors.
 */
export const pseudoWords = (text: string) => mirror(text);

/** One string, pseudo-localized: accented, padded by a third, bracketed. */
export function pseudoLocalize(text: string): string {
  if (!text.trim()) return text;
  const body = text
    .split(PROTECTED)
    .map((part, i) => (i % 2 === 1 ? part : mirror(part)))
    .join("");
  const letters = text.replace(PROTECTED, "").replace(/\s/g, "").length;
  const pad = "~".repeat(Math.max(1, Math.round(letters / 3)));
  return `[${body} ${pad}]`;
}

/** Every string of a catalog or a content module, pseudo-localized; the shape is kept. */
export function pseudoDeep<T>(value: T): T {
  if (typeof value === "string") return pseudoLocalize(value) as T;
  if (Array.isArray(value)) return value.map(pseudoDeep) as T;
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype)
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, pseudoDeep(v)])) as T;
  return value;
}

/** Whether a rendered string went through the pseudo-locale — what the pseudo test checks. */
export function isPseudo(text: string): boolean {
  return /^\[.*~+\]$/s.test(text.trim());
}
