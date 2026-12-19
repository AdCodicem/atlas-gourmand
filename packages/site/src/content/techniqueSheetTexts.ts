import type { EncyclopediaNote } from "./encyclopediaData";
import type {
  TechniqueFamily,
  TechniqueSheet,
  TechniqueSheetStructure,
} from "./encyclopedia/techniques";
import { withTexts } from "./texts";
import {
  everyKey,
  noStrayText,
  sameLength,
  type EncyclopediaDrawingText,
  type EncyclopediaMentionText,
  type EncyclopediaNameText,
} from "./utensilSheetTexts";

/*
 * The gesture sheets' words in one language, and the labels of the families they are filed
 * under. The rest — ids, slugs, family, the cut's gauge, the names as their own languages write
 * them, the tools' sheets, the record's number, the recipes cited — is structure
 * (`techniqueSheetStructures`, `techniqueFamilyStructures`), the same in every language.
 */

/** A tool's words — its sheet, when it has one, is structure. */
export interface TechniqueToolText {
  name: string;
  /** What to know about it for this gesture */
  note?: string;
}

/** One gesture sheet's words in one language. */
export interface TechniqueSheetText {
  /**
   * Its name: French culinary terms the language uses stay French (« Julienne », « Mirepoix »);
   * otherwise the language's own words (« Écumer », “Skimming”)
   */
  name: string;
  /** Under the tile's name: the measure of a cut (« 1 à 2 mm × 4 à 5 cm »), what the gesture is done to otherwise */
  sub: string;
  lede: string;
  /** What the preview card answers — a few words written for it */
  peek: { tool: string; measure: string };
  /** The sketch's words, for a gesture that isn't a cut */
  sketch?: EncyclopediaDrawingText;
  /** Each name's words, in the order of the structure's names */
  names: EncyclopediaNameText[];
  /** The gesture, step by step — in the infinitive, one action a step; may cite a sheet as « [[ref|texte]] » */
  steps: string[];
  /** « Le piège » — the common mistake and how to avoid it */
  trap: string;
  /** Each tool's words, in the order of the structure's tools */
  tools: TechniqueToolText[];
  /** The bristol card's handwritten values — its number is structure */
  record: { measure: string; tool: string };
  note?: EncyclopediaNote;
  /**
   * What the see-all link says after « Voir les N recettes » and the list's name after
   * « Recettes » (« avec une julienne », “with a julienne”; « où l'on écume », “that call for skimming”)
   */
  which: string;
  /** Each mention's role, by recipe id — left out when the sheet cites no recipe */
  recipes?: Record<string, EncyclopediaMentionText>;
}

/** Every gesture sheet's words in one language. */
export interface TechniqueSheetTexts {
  /** Each family's label — the tab's sections (« Couper », “Cutting”) */
  families: Record<TechniqueFamily, string>;
  /** Each sheet's words, by sheet id */
  sheets: Record<string, TechniqueSheetText>;
}

/**
 * The gesture sheets in a language, and their families' labels in the structure's order — the
 * order of the tab's sections.
 */
export function dressTechniqueSheets(
  structures: readonly TechniqueSheetStructure[],
  families: readonly TechniqueFamily[],
  texts: TechniqueSheetTexts,
): { techniqueSheets: TechniqueSheet[]; techniqueFamilies: Record<TechniqueFamily, string> } {
  everyKey("techniqueSheets.families", families, texts.families);
  noStrayText("technique family", families, texts.families);
  const techniqueFamilies = Object.fromEntries(
    families.map((f) => [f, texts.families[f]]),
  ) as Record<TechniqueFamily, string>;

  noStrayText(
    "technique sheet",
    structures.map((s) => s.id),
    texts.sheets,
  );
  const techniqueSheets = structures.map((s): TechniqueSheet => {
    const t = texts.sheets[s.id];
    const path = `techniqueSheets[${s.id}]`;
    if (!t) throw new Error(`No words for the technique sheet "${s.id}"`);
    sameLength(`${path}.names`, s.names, t.names);
    sameLength(`${path}.tools`, s.tools, t.tools);
    everyKey(
      `${path}.recipes`,
      s.recipes.map((m) => m.id),
      t.recipes,
    );
    return withTexts(s, t, path) as unknown as TechniqueSheet;
  });
  return { techniqueSheets, techniqueFamilies };
}
