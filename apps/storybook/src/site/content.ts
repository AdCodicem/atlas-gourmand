import {
  contentOf,
  sketchProps,
  type DishSketch,
  type SiteContent,
} from "@atlas-gourmand/site/content";
import { useLocale } from "../i18n";

/*
 * The mockup reads the content whole, in the language being read — it bundles every language.
 * The content itself is `@atlas-gourmand/site/content`'s; the real site hands each page its slice
 * instead (ADR 0013).
 */

/** The content in the language being read. */
export function useContent(): SiteContent {
  return contentOf(useLocale());
}

/** `sketchProps` in the reader's language: what a thumbnail takes for a recipe's sketch. */
export function useDishSketch(): (id: string) => { image?: DishSketch; imageAlt?: string } {
  const { locale } = useContent();
  return (id) => sketchProps(id, locale);
}
