import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { IconAlertTriangle } from "@tabler/icons-react";
import { FAN_OFFSET_C, useUiTranslation } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { asWritten, type OvenWords } from "../content/marks";
import type { Prefs } from "../journal";
import type { PeekWarning } from "./peeks";
import shared from "./page.module.css";

/*
 * What « Tes préférences » changes on a page, once its reader's journal is read: the oven the
 * temperatures are written for, and the allergens a sheet or a preview names first. The site and
 * the mockup hand them the reader's preferences; what each foodstuff breaks comes from the page's
 * slice (`breaks`) on the site, from the content in the mockup.
 */

/**
 * The reader's oven, in words: a fan oven reads every temperature 20 °C lower, and says so
 * (« 160 °C, chaleur tournante »); a conventional one reads the journal's.
 */
export function useOvenWords(oven: Prefs["oven"] | undefined): OvenWords {
  const { t } = useTranslation("recipe");
  return useMemo(
    () => (oven === "fan" ? (celsius) => t("oven.fan", { c: celsius - FAN_OFFSET_C }) : asWritten),
    [oven, t],
  );
}

/**
 * The reader's allergens in what a key names — a foodstuff, or a preparation by what its batch
 * takes, as `breaksOf` reads it —, as a sentence: « Contient un de tes allergènes : sésame. »
 * Nothing when none is, nor without an allergy. Its words: the `site` and `profile` namespaces.
 */
export function useAllergyWarning(
  breaksOf: (ref: string) => readonly string[],
  allergies: readonly string[],
): PeekWarning | undefined {
  const { t } = useTranslation("site");
  const { t: tp } = useTranslation("profile");
  const { grammar, lang } = useUiTranslation();
  const key = allergies.join("|");
  return useMemo(() => {
    if (!key) return undefined;
    const mine = key.split("|");
    return (ref) => {
      const found = [...new Set(breaksOf(ref).filter((b) => mine.includes(b)))];
      if (found.length === 0) return undefined;
      const names = found.map((a) =>
        tp(`prefs.allergens.${a as "no-sesame"}`).toLocaleLowerCase(lang),
      );
      return t("peek.allergy", { count: found.length, allergens: grammar.list(names) });
    };
  }, [key, breaksOf, t, tp, grammar, lang]);
}

/**
 * A sheet's warning, at its head: the reader's allergen its foodstuff holds, in red — stronger than
 * a choice. Nothing drawn without one.
 */
export function AllergyNote({ warning }: { warning?: string }) {
  if (!warning) return null;
  return (
    <div className={`${shared.dietNote} ${shared.sheetAllergy}`} data-kind="allergy" role="note">
      <span className={shared.dietNoteSign}>
        <Icon icon={IconAlertTriangle} />
      </span>
      <p className={shared.dietNoteTitle}>{warning}</p>
    </div>
  );
}
