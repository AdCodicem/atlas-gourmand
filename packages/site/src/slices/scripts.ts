/**
 * The scripts the journal writes beyond its own faces' (Latin, Latin Extended, Vietnamese): each
 * has its stylesheet in `@atlas-gourmand/tokens` (`scripts/<script>.css`), which a page links only
 * when it writes that script — a dish's own name, a stamp struck there (#62).
 */
export const SCRIPTS = [
  "greek",
  "korean",
  "japanese",
  "chinese",
  "thai",
  "lao",
  "arabic",
  "ethiopic",
  "devanagari",
  "georgian",
] as const;

/** A script with a stylesheet of its own. */
export type Script = (typeof SCRIPTS)[number];

/** What gives a script away, but the Han characters, which Japanese and Chinese share. */
const SIGNS: readonly (readonly [Script, RegExp])[] = [
  ["greek", /\p{Script=Greek}/u],
  ["korean", /\p{Script=Hangul}/u],
  ["japanese", /[\p{Script=Hiragana}\p{Script=Katakana}]/u],
  ["thai", /\p{Script=Thai}/u],
  ["lao", /\p{Script=Lao}/u],
  ["arabic", /\p{Script=Arabic}/u],
  ["ethiopic", /\p{Script=Ethiopic}/u],
  ["devanagari", /\p{Script=Devanagari}/u],
  ["georgian", /\p{Script=Georgian}/u],
];

const HAN = /\p{Script=Han}/u;

/**
 * The scripts a page writes, read from its slice — every string in it, wherever it sits — in
 * `SCRIPTS`' order. Han characters are Chinese where the slice tags a text `zh…` (`--font-scripts-zh`
 * draws them), Japanese where it tags one `ja…` or names neither: `--font-scripts` puts Japanese
 * first. A script the slice holds but the page doesn't show costs one small stylesheet, never a
 * font: a face is downloaded only for a glyph drawn (`unicode-range`).
 */
export function scriptsOf(slice: unknown): Script[] {
  const found = new Set<Script>();
  const langs: string[] = [];
  let han = false;
  const walk = (value: unknown): void => {
    if (typeof value === "string") {
      for (const [script, sign] of SIGNS) if (sign.test(value)) found.add(script);
      han ||= HAN.test(value);
    } else if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (value && typeof value === "object") {
      for (const [key, v] of Object.entries(value)) {
        if (/lang$/i.test(key) && typeof v === "string") langs.push(v.toLowerCase());
        walk(v);
      }
    }
  };
  walk(slice);
  if (han) {
    const zh = langs.some((l) => l.startsWith("zh"));
    if (zh) found.add("chinese");
    if (!zh || langs.some((l) => l.startsWith("ja"))) found.add("japanese");
  }
  return SCRIPTS.filter((s) => found.has(s));
}
