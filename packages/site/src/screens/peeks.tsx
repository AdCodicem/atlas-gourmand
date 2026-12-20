import { useCallback, type ReactNode } from "react";
import { CutGauge, Peek, type PeekSheet } from "@atlas-gourmand/ui";
import { useHrefOf } from "../frame/Header";
import { MARK, ovenWords, type OvenWords } from "../content/marks";
import type { Lang } from "../paths";
import { omit } from "../slices/omit";
import type { PeekData } from "../slices/peeks";

/*
 * A preview drawn: the plain data a page carries (`PeekData`) laid into `Peek`'s card — its link's
 * address written from its route, a cut's gauge drawn life size —, and the marks of a text turned
 * into previews where the page carries one, into their plain words otherwise.
 */

/** What the reader's profile adds to a card (one of their allergens, M06): the app's to say. */
export type PeekWarning = (ref: string) => string | undefined;

/** A preview's card, from its data: `href` is its route's address in the page's language. */
export function peekSheet(data: PeekData, href: string, warning?: string): PeekSheet {
  const { gauge, gaugeWide } = data;
  return {
    ...omit(data, "route", "gauge", "gaugeWide"),
    ...(gauge && {
      visual: <CutGauge {...gauge} dimensions={!!gaugeWide} />,
      visualWide: gaugeWide,
    }),
    ...(warning && { warning }),
    href,
  };
}

/** A preview by key, from what the page carries — `undefined` for a key without one. */
export type PeekOf = (ref: string) => PeekSheet | undefined;

/** The previews a page carries, read by key in its language, the reader's warnings added. */
export function usePeekOf(
  peeks: Readonly<Record<string, PeekData>>,
  lang: Lang,
  warn?: PeekWarning,
): PeekOf {
  const hrefOf = useHrefOf();
  return useCallback(
    (ref: string) => {
      const data = peeks[ref];
      return data && peekSheet(data, hrefOf(data.route, lang), warn?.(ref));
    },
    [peeks, lang, warn, hrefOf],
  );
}

/**
 * A text of the content with its marks turned into previews — a mark whose key has none reads as
 * its plain words: the text never shows its brackets — and its oven temperatures written by `say`.
 */
export function linkedWords(text: string, peekOf: PeekOf, say?: OvenWords): ReactNode {
  text = ovenWords(text, say);
  const parts: ReactNode[] = [];
  let last = 0;
  for (const mark of text.matchAll(MARK)) {
    const [whole, ref, words] = mark;
    const at = mark.index ?? 0;
    const sheet = peekOf(ref);
    parts.push(
      text.slice(last, at),
      sheet ? (
        <Peek key={at} {...sheet}>
          {words}
        </Peek>
      ) : (
        words
      ),
    );
    last = at + whole.length;
  }
  if (last === 0) return text;
  return [...parts, text.slice(last)];
}
