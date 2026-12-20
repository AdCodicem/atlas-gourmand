import type { ReactNode } from "react";
import { PSEUDO, pseudoWords, type Grammar, type Locale } from "@atlas-gourmand/ui";

/** Where an item stands in a text the grammar or a catalog wrote — characters no text carries. */
const SLOT = /\uE000(\d+)\uE001/;

/** The placeholder of the `i`-th item: what `fillSlots` puts the item back in place of. */
const slot = (i: number) => `\uE000${i}\uE001`;

/**
 * A list of `count` items as the reader's language writes it — « a, b et c », "a, b, and c" —,
 * each item a placeholder for `fillSlots`. The pseudo-locale's grammar writes its « et » as French
 * does: it is mirrored here like the rest of the page.
 */
export function writtenList(count: number, grammar: Grammar, locale: Locale): string {
  const written = grammar.list(Array.from({ length: count }, (_, i) => slot(i)));
  if (locale !== PSEUDO) return written;
  return written
    .split(SLOT)
    .map((part, k) => (k % 2 === 1 ? slot(Number(part)) : pseudoWords(part)))
    .join("");
}

/** A text written around placeholders (`writtenList`), each item put back in its place. */
export function fillSlots(text: string, items: ReactNode[]): ReactNode[] {
  return text
    .split(SLOT)
    .map((part, k) => (k % 2 === 1 ? items[Number(part)] : part))
    .filter((part) => part !== "");
}

/** Elements joined as the reader's language writes a list — « a, b et c », "a, b, and c". */
export function joinList(items: ReactNode[], grammar: Grammar, locale: Locale): ReactNode[] {
  return fillSlots(writtenList(items.length, grammar, locale), items);
}
