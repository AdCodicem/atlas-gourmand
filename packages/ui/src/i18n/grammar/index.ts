import type { Lang } from "../i18n";
import { en } from "./en";
import { fr } from "./fr";
import type { Grammar } from "./types";

export type { Grammar } from "./types";

const GRAMMARS: Record<Lang, Grammar> = { fr, en };

/** The grammar of a language — French when none is given, the journal's language. */
export function grammarOf(lang: Lang = "fr"): Grammar {
  return GRAMMARS[lang];
}
