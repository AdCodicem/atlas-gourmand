import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AddressBook,
  Button,
  Card,
  Input,
  scaleQty,
  Select,
  type Ingredient,
  type Unit,
} from "@atlas-gourmand/ui";
import { IconAlertTriangle, IconExternalLink, IconPlus } from "@tabler/icons-react";
import { EncyclopediaIndex, EncyclopediaSheet } from "@atlas-gourmand/site/encyclopedia";
import {
  encyclopediaIndexData,
  encyclopediaIndexStructuredData,
  offersOf,
  sheetData,
  sheetStructuredData,
  type IngredientSheet,
} from "@atlas-gourmand/site/content";
import { Icon } from "../icons";
import { useGrammar, useLang, useLocale } from "../i18n";
import { useContent } from "./content";
import { useAllergyWarning, useOvenWords } from "./peeks";
import { buyAnchor, hrefOf, type EncyclopediaView } from "./routes";
import { searchQuery } from "@atlas-gourmand/site/search";
import { ADDRESSES, StructuredData } from "./seo";
import s from "./site.module.css";

/*
 * « L'encyclopédie » is `@atlas-gourmand/site`'s screens, which the real site draws too: each
 * reads its slice, built here from the content the mockup bundles. What the site doesn't have
 * yet — the partners' address book, the add-to-list form, the link to the search for a thing's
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
      warning={
        warning && (
          <div className={`${s.dietNote} ${s.sheetAllergy}`} data-kind="allergy" role="note">
            <span className={s.dietNoteSign}>
              <Icon icon={IconAlertTriangle} />
            </span>
            <p className={s.dietNoteTitle}>{warning}</p>
          </div>
        )
      }
      addToList={ingredient && <AddToList sheet={ingredient} onAddToBasket={onAddToBasket} />}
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

/** Adding the foodstuff to the shopping list by hand — the reader picks the amount. */
function AddToList({
  sheet,
  onAddToBasket,
}: {
  sheet: IngredientSheet;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
}) {
  const { t } = useTranslation("encyclopedia");
  const content = useContent();
  const grammar = useGrammar();
  const [qty, setQty] = useState(sheet.buy.defaultQty);
  const [unit, setUnit] = useState<Unit | "">(sheet.buy.defaultUnit);
  const [done, setDone] = useState<string>();
  const food = content.pantry[sheet.ref];
  const n = Math.max(1, Math.round(qty) || 1);
  // The unit agrees with the count, the way the recipe page writes it: « 1 botte », « 2 bottes ».
  // Counted by the piece, there is no unit: the option names the foodstuff instead.
  const written = (u: Unit | "") => {
    const scaled = scaleQty(
      n,
      u || undefined,
      1,
      1,
      { ...food, name: food?.name ?? sheet.name },
      grammar,
    );
    return u ? scaled.unit : (scaled.name ?? sheet.name);
  };
  const id = `add-${sheet.ref}`;
  return (
    <Card className={s.addCard}>
      <form
        className={s.addForm}
        onSubmit={(e) => {
          e.preventDefault();
          onAddToBasket([{ ref: sheet.ref, qty: n, ...(unit ? { unit } : {}) }], 1, 1);
          setDone(
            unit
              ? t("add.doneUnit", { qty: n, unit: written(unit), name: sheet.name })
              : t("add.donePieces", { qty: n, name: written("") }),
          );
        }}
      >
        <h3 className={s.addTitle}>{t("add.title")}</h3>
        <div className={s.addRow}>
          <Input
            id={`${id}-qty`}
            label={t("add.quantity")}
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            value={qty}
            onChange={(e) => {
              setQty(Number(e.target.value));
              setDone(undefined);
            }}
            style={{ flex: "1 1 90px", minWidth: 0 }}
          />
          <Select
            id={`${id}-unit`}
            label={t("add.unit")}
            value={unit}
            onChange={(e) => {
              setUnit(e.target.value as Unit | "");
              setDone(undefined);
            }}
            options={sheet.buy.units.map((u) => ({ value: u, label: written(u) }))}
            style={{ flex: "1.4 1 130px", minWidth: 0 }}
          />
        </div>
        <Button type="submit" full icon={<Icon icon={IconPlus} />}>
          {t("add.submit")}
        </Button>
        <p className={s.addHint}>{t("add.hint")}</p>
        <p className={s.addDone} aria-live="polite">
          {done}
        </p>
      </form>
    </Card>
  );
}
