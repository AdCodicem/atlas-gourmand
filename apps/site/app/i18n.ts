import { createInstance, type i18n as I18n } from "i18next";
import {
  addUiResources,
  BASE_OPTIONS,
  registerUiCatalogs,
  UI_NS,
  type UiCatalog,
} from "@atlas-gourmand/ui";
import { SITE_NS, type Lang, type SiteCatalog } from "@atlas-gourmand/site";

/** The words a page is delivered with, by namespace: `site` and `ui` always, a screen's its own. */
export interface Words {
  site: SiteCatalog;
  ui: UiCatalog;
  [ns: string]: object;
}

/** One instance per language, made once: a client navigation to the other language makes its own. */
const instances = new Map<Lang, I18n>();

/**
 * The instance of a language, with the words the page brought — created synchronously, so the
 * prerender and the hydration read the same words. A namespace a page brings for the first time
 * joins the instance; the design system's words are handed to it too (`registerUiCatalogs`), so
 * its pure logic speaks the page's language.
 */
export function i18nOf(lang: Lang, words: Partial<Words>): I18n {
  let i18n = instances.get(lang);
  if (!i18n) {
    i18n = createInstance({ ...BASE_OPTIONS, lng: lang, ns: [SITE_NS], defaultNS: SITE_NS });
    i18n.init();
    instances.set(lang, i18n);
  }
  for (const [ns, catalog] of Object.entries(words))
    if (catalog && ns !== UI_NS && !i18n.hasResourceBundle(lang, ns))
      i18n.addResourceBundle(lang, ns, catalog);
  if (words.ui) registerUiCatalogs({ [lang]: words.ui });
  return addUiResources(i18n);
}
