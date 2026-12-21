import { useEffect, useMemo } from "react";
import { AddressBook, type Ingredient } from "@atlas-gourmand/ui";
import { IconExternalLink } from "@tabler/icons-react";
import { AddToList, EncyclopediaIndex, EncyclopediaSheet } from "@atlas-gourmand/site/encyclopedia";
import { AllergyNote } from "@atlas-gourmand/site";
import {
  encyclopediaIndexData,
  encyclopediaIndexStructuredData,
  offersOf,
  sheetData,
  sheetStructuredData,
} from "@atlas-gourmand/site/content";
import { Icon } from "../icons";
import { useLang, useLocale } from "../i18n";
import { useContent } from "./content";
import { useAllergyWarning, useOvenWords } from "./peeks";
import { buyAnchor, hrefOf, type EncyclopediaView } from "./routes";
import { searchQuery } from "@atlas-gourmand/site/search";
import { ADDRESSES, StructuredData } from "./seo";

/*
 * « L'encyclopédie » is `@atlas-gourmand/site`'s screens, which the real site draws too: each
 * reads its slice, built here from the content the mockup bundles. What the site doesn't have
 * yet — the partners' address book, the add-to-list form (the package's `AddToList`), the link to the search for a thing's
 * name, the reader's allergy warning — the mockup hands them through their props and slots.
 */

export function Encyclopedia({
  view,
  onAddToBasket,
}: {
  view: EncyclopediaView;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
}) {
  const locale = useLocale();
  const lang = useLang();
  const content = useContent();
  const warn = useAllergyWarning();
  const ovenWords = useOvenWords();
  const { tab, item } = view;
  const sheet = useMemo(
    () => (item ? sheetData(tab, item, locale) : undefined),
    [tab, item, locale],
  );
  const index = useMemo(() => encyclopediaIndexData(tab, locale), [tab, locale]);

  // Coming from the shopping list: straight to the addresses.
  useEffect(() => {
    if (view.section === "buy") document.getElementById(buyAnchor(lang))?.scrollIntoView();
  }, [view, lang]);

  if (!sheet)
    return (
      <EncyclopediaIndex
        data={index}
        structuredData={
          <StructuredData
            data={encyclopediaIndexStructuredData(index, ADDRESSES)}
            route={{ screen: "encyclopedia", view: { tab } }}
          />
        }
      />
    );

  // The address book and the add-to-list form are the mockup's: read from its own content.
  const ingredient =
    sheet.tab === "ingredients" ? content.ingredientSheets.find((i) => i.ref === item) : undefined;
  const offers =
    ingredient ??
    (sheet.tab === "utensils" ? content.utensilSheets.find((u) => u.id === item) : undefined);
  const warning = ingredient && warn(ingredient.ref);
  return (
    <EncyclopediaSheet
      data={sheet}
      peekWarning={warn}
      ovenWords={ovenWords}
      seeAllHref={hrefOf({ screen: "search" }, lang) + searchQuery({ q: sheet.seeAll })}
      warning={<AllergyNote warning={warning} />}
      addToList={
        sheet.tab === "ingredients" && (
          <AddToList data={sheet} onAdd={(items) => onAddToBasket(items, 1, 1)} />
        )
      }
      addressBook={
        offers && (
          <AddressBook
            offers={offersOf(offers.slugs[lang], offers.buy.offers, content.offerKinds)}
            linkIcon={<Icon icon={IconExternalLink} size={17} />}
          />
        )
      }
      structuredData={
        <StructuredData
          data={sheetStructuredData(sheet, ADDRESSES)}
          route={{ screen: "encyclopedia", view: { tab, item } }}
        />
      }
    />
  );
}
