import { useTranslation } from "react-i18next";
import { IconAlertTriangle } from "@tabler/icons-react";
import {
  defaultChoice,
  dietChoice,
  RecipeMention,
  type IngredientChoice,
} from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { useHrefOf } from "../frame/Header";
import { ALLERGENS, AVOIDS, REGIMES } from "../journal";
import { tagSign } from "../signs/facetIcons";
import { adaptRecipe } from "../content/adapt";
import type { RecipeData } from "../slices/recipe";
import shared from "./page.module.css";

/*
 * What the reader's profile says of a recipe, at the head of its ingredients — once their journal
 * is read: the page is prerendered as the journal writes the recipe, for every reader.
 */

/** Two choices are the same when they keep and swap the same lines. */
function sameChoice(a: IngredientChoice, b: IngredientChoice) {
  const norm = (c: IngredientChoice) =>
    JSON.stringify(
      [
        Object.entries(c.picks).filter(([, v]) => v),
        Object.entries(c.off).filter(([, v]) => v),
        Object.entries(c.groupsOff).filter(([, v]) => v),
      ].map((e) => e.sort()),
    );
  return norm(a) === norm(b);
}

/**
 * What the reader's profile says of a recipe, at the head of its ingredients: what it adapted
 * (« Adaptée à ton profil », and the way back to the recipe as written), or what nothing replaces —
 * in red for an allergy, stronger than a choice — and a sister of the family that suits.
 */
export function DietNotes({
  data,
  choice,
  onChoice,
  diets,
  allergies,
}: {
  data: RecipeData;
  choice: IngredientChoice;
  onChoice: (choice: IngredientChoice) => void;
  /** The diets of the reader's profile: they pick the alternatives when nothing is stored */
  diets: readonly string[];
  /** Among the diets, the reader's allergies: what nothing replaces is said in red */
  allergies: readonly string[];
}) {
  const { t } = useTranslation("recipe");
  const { t: tp } = useTranslation("profile");
  const hrefOf = useHrefOf();
  const { lang, pantry, page, sisters } = data;
  const lower = (text: string) => text.toLocaleLowerCase(lang);
  const adapted = adaptRecipe(page, choice, pantry);

  // What the profile adapted, or what it couldn't — and a sister that suits.
  const fromDiets = dietChoice(page.ingredients, diets, pantry, defaultChoice(page.ingredients));
  const adaptedByDiets =
    diets.length > 0 &&
    !sameChoice(fromDiets.choice, defaultChoice(page.ingredients)) &&
    sameChoice(choice, fromDiets.choice);
  const { conflicts: all } = dietChoice(page.ingredients, diets, pantry, choice);
  // An allergy is stronger than a choice: what nothing replaces for it is said apart, in red.
  const isAllergy = (d: string) => allergies.includes(d);
  const allergic = all.filter((c) => c.diets.some(isAllergy));
  const conflicts = all.filter((c) => !c.diets.some(isAllergy));
  const conflictDiets = [...new Set(conflicts.flatMap((c) => c.diets))];
  const allergens = [...new Set(allergic.flatMap((c) => c.diets.filter(isAllergy)))];
  const sister = (keys: readonly string[]) =>
    keys.length > 0
      ? sisters.find((r) => dietChoice(r.ingredients, keys, pantry).conflicts.length === 0)
      : undefined;
  const suits = sister(diets);
  const suitsAllergies = sister(allergies);
  // The swaps are keyed twice, by line (« group:ref ») and by ref: the lines alone are said, and a
  // swap two lines share (the fish sauce of the rolls and of the sauce) is said once.
  const swapped = [
    ...new Set(
      Object.entries(adapted.swaps).flatMap(([key, alt]) => {
        if (!alt || !key.includes(":")) return [];
        const ref = key.slice(key.indexOf(":") + 1);
        return [
          t("diet.swap", {
            alternative: alt.name ?? pantry[alt.ref]?.name ?? alt.ref,
            original: pantry[ref]?.name ?? ref,
          }),
        ];
      }),
    ),
  ];
  /** A diet's name as the profile writes it — a regime, a « sans », an allergen. */
  const dietName = (d: string) =>
    (REGIMES as readonly string[]).includes(d)
      ? lower(tp(`prefs.regimes.${d as (typeof REGIMES)[number]}.label`))
      : (AVOIDS as readonly string[]).includes(d)
        ? tp("prefs.avoid.without", {
            what: lower(tp(`prefs.avoids.${d as (typeof AVOIDS)[number]}`)),
          })
        : (ALLERGENS as readonly string[]).includes(d)
          ? lower(tp(`prefs.allergens.${d as (typeof ALLERGENS)[number]}`))
          : lower(data.diets[d] ?? d);
  const dietNames = (keys: readonly string[]) => keys.map(dietName).join(", ");
  // « Rien ne remplace ici A, B ni C » — the language says how the last one joins the others.
  const nothingFor = (names: string[]) =>
    names.length < 2
      ? (names[0] ?? "")
      : t("diet.nor", {
          count: names.length - 1,
          first: names.slice(0, -1).join(", "),
          last: names[names.length - 1],
        });
  const nothingReplaces = nothingFor(conflicts.map((c) => c.name));

  return (
    <>
      {adaptedByDiets && (
        <div className={shared.dietNote} data-kind="adapted" role="status">
          <span className={shared.dietNoteSign}>{tagSign(`diet:${diets[0]}`)}</span>
          <div>
            <p className={shared.dietNoteTitle}>{t("diet.adapted", { diets: dietNames(diets) })}</p>
            {swapped.length > 0 && <p>{swapped.join(" · ")}.</p>}
            <button
              type="button"
              className={shared.dietNoteLink}
              onClick={() => onChoice(defaultChoice(page.ingredients))}
            >
              {t("diet.asWritten")}
            </button>
          </div>
        </div>
      )}
      {allergic.length > 0 && (
        <div className={shared.dietNote} data-kind="allergy" role="status">
          <span className={shared.dietNoteSign}>
            <Icon icon={IconAlertTriangle} />
          </span>
          <div>
            <p className={shared.dietNoteTitle}>
              {t("diet.allergy", {
                count: allergens.length,
                allergens: dietNames(allergens),
              })}
            </p>
            <p>{t("diet.nothingReplaces", { names: nothingFor(allergic.map((c) => c.name)) })}</p>
            {suitsAllergies && (
              <RecipeMention
                className={shared.dietNoteSuggest}
                title={suitsAllergies.title}
                lang={suitsAllergies.lang}
                native={suitsAllergies.native}
                country={suitsAllergies.country}
                note={t("diet.suits", { subtitle: lower(suitsAllergies.subtitle) })}
                image={suitsAllergies.image}
                imageAlt={suitsAllergies.imageAlt}
                imageNote={suitsAllergies.sketch}
                href={hrefOf({ screen: "recipe", id: suitsAllergies.id }, lang)}
              />
            )}
          </div>
        </div>
      )}
      {conflicts.length > 0 && (
        <div className={shared.dietNote} data-kind="conflict" role="status">
          <span className={shared.dietNoteSign}>{tagSign(`diet:${conflictDiets[0]}`)}</span>
          <div>
            <p className={shared.dietNoteTitle}>
              {t("diet.conflict", { diets: dietNames(conflictDiets) })}
            </p>
            <p>{t("diet.nothingReplaces", { names: nothingReplaces })}</p>
            {suits && (
              <RecipeMention
                className={shared.dietNoteSuggest}
                title={suits.title}
                lang={suits.lang}
                native={suits.native}
                country={suits.country}
                note={t("diet.suits", { subtitle: lower(suits.subtitle) })}
                image={suits.image}
                imageAlt={suits.imageAlt}
                imageNote={suits.sketch}
                href={hrefOf({ screen: "recipe", id: suits.id }, lang)}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
