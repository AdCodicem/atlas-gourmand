import greek from "@atlas-gourmand/tokens/scripts/greek.css?url";
import korean from "@atlas-gourmand/tokens/scripts/korean.css?url";
import japanese from "@atlas-gourmand/tokens/scripts/japanese.css?url";
import chinese from "@atlas-gourmand/tokens/scripts/chinese.css?url";
import thai from "@atlas-gourmand/tokens/scripts/thai.css?url";
import lao from "@atlas-gourmand/tokens/scripts/lao.css?url";
import arabic from "@atlas-gourmand/tokens/scripts/arabic.css?url";
import ethiopic from "@atlas-gourmand/tokens/scripts/ethiopic.css?url";
import devanagari from "@atlas-gourmand/tokens/scripts/devanagari.css?url";
import georgian from "@atlas-gourmand/tokens/scripts/georgian.css?url";
import type { Script } from "@atlas-gourmand/site/content";

/*
 * The other scripts' faces (#62): the stylesheet every page waits for holds the journal's three
 * faces alone; each other script's `@font-face` rules are a stylesheet Vite builds apart, hashed
 * under `/assets/`, which a page links only when its slice writes that script (`scriptsOf`, read
 * at build time by its loader). Only the addresses reach the bundle.
 */
const STYLESHEETS: Record<Script, string> = {
  greek,
  korean,
  japanese,
  chinese,
  thai,
  lao,
  arabic,
  ethiopic,
  devanagari,
  georgian,
};

/** The `<link>`s of the scripts a page writes, as a route's `meta` entries. */
export const scriptLinks = (scripts: readonly Script[] = []) =>
  scripts.map((script) => ({ tagName: "link", rel: "stylesheet", href: STYLESHEETS[script] }));
