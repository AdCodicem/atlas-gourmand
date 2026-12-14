import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { IconId, IconNotebook, IconAdjustmentsHorizontal } from "@tabler/icons-react";
import { LuggageLabel, type LuggageLabelProps } from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { useGrammar } from "../i18n";
import { formatStampDate } from "@atlas-gourmand/site/content";
import { useContent } from "./content";
import { labelOf, labelPicture, type LabelState, type LabelVia } from "./labels";
import { SiteLink, useHref } from "./routes";
import type { ScreenId } from "./routes";
import s from "./site.module.css";

/*
 * What the journal's pages share: the tabs that go from one to the other, a label with its
 * handwritten date, the words a label is called by.
 */

/** Carnet · Préférences · Compte — the journal's three pages, the one open marked. */
export function JournalTabs({ current }: { current: "profile" | "preferences" | "account" }) {
  const { t } = useTranslation("account");
  const href = useHref();
  const tabs: Array<{ id: typeof current; label: string; icon: ReactNode }> = [
    { id: "profile", label: t("tabs.journal"), icon: <Icon icon={IconNotebook} size={18} /> },
    {
      id: "preferences",
      label: t("tabs.prefs"),
      icon: <Icon icon={IconAdjustmentsHorizontal} size={18} />,
    },
    { id: "account", label: t("tabs.account"), icon: <Icon icon={IconId} size={18} /> },
  ];
  return (
    <nav className={s.journalTabs} aria-label={t("tabs.label")}>
      {tabs.map((tab) => (
        <SiteLink
          key={tab.id}
          className={`${s.journalTab}${tab.id === current ? ` ${s.journalTabOn}` : ""}`}
          aria-current={tab.id === current ? "page" : undefined}
          href={href({ screen: tab.id as ScreenId & typeof current })}
        >
          {tab.icon}
          {tab.label}
        </SiteLink>
      ))}
    </nav>
  );
}

/** A label's words in the reader's language. */
export function useLabelWords() {
  const { t } = useTranslation("labels");
  return {
    title: (id: string) => t(`items.${id as "bookworm"}.title`),
    cond: (id: string) => t(`items.${id as "bookworm"}.cond`),
    done: (id: string) => t(`items.${id as "bookworm"}.done`),
    lede: (id: string) => t(`items.${id as "bookworm"}.lede`),
    hint: (id: string) => t(`items.${id as "grand-tour"}.hint`),
  };
}

/** What earned a label, in a few words written by hand: the recipe, the sheets, the store. */
export function useVia(storeName: (id: string) => string): (via?: LabelVia) => string | undefined {
  const { t } = useTranslation("labels");
  const { recipes } = useContent();
  return (via) => {
    if (!via) return undefined;
    if (via.kind === "recipe") return recipes.find((r) => r.id === via.id)?.title;
    if (via.kind === "sheets") return t("via.sheets", { count: via.count });
    if (via.kind === "store") return storeName(via.id);
    return t("via.region");
  };
}

/** A label as the journal shows it: pasted (or its slot), its name, its date and what earned it. */
export function LabelFigure({
  state,
  width,
  storeName,
  className,
}: {
  state: LabelState;
  width: number;
  storeName: (id: string) => string;
  className?: string;
}) {
  const { t } = useTranslation("labels");
  const { locale } = useContent();
  const words = useLabelWords();
  const via = useVia(storeName);
  const label = labelOf(state.id)!;
  const shown = luggageProps(state, words.title(state.id), words.cond(state.id));
  return (
    <figure className={`${s.labelFigure}${className ? ` ${className}` : ""}`}>
      <LuggageLabel {...shown} width={width} />
      <figcaption className={s.labelCaption}>
        <span className={s.labelName}>
          {label.secret && !state.earned ? t("secret") : shown.name}
        </span>
        {state.earned && (
          <span className={s.labelHand}>
            {t("earnedOn", { date: formatStampDate(state.earned.date, locale) })}
            {via(state.earned.via) && (
              <>
                <br />
                {via(state.earned.via)}
              </>
            )}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

/** What `LuggageLabel` takes for a label in a given state. */
export function luggageProps(
  state: LabelState,
  title: string,
  condition: string,
): Omit<LuggageLabelProps, "width"> {
  const label = labelOf(state.id)!;
  return {
    name: title,
    shape: label.shape,
    ink: label.ink,
    seed: label.id,
    state: state.earned ? "earned" : label.secret ? "secret" : "locked",
    condition: state.earned || label.secret ? undefined : condition,
    progress: state.earned || label.secret ? undefined : state.progress,
    ...(state.earned ? labelPicture(label.id) : {}),
  };
}

/** A list after a negation in the reader's language — « sans a, ni b, ni c », “without a, b, or c”. */
export function useNorList(): (items: string[]) => string {
  const grammar = useGrammar();
  return (items) => grammar.norList(items);
}

/** A list joined in the reader's language — « A, B et C », “A, B, and C” (its grammar's). */
export function useListFormat(): (items: string[]) => string {
  const grammar = useGrammar();
  return (items) => grammar.list(items);
}

/**
 * One choice among several, drawn as a card: a native radio button (the keyboard's arrows go from
 * one to the next), its label covering the whole card so a press anywhere picks it. `extra` sits
 * above that cover — the servings' stepper.
 */
export function ChoiceCard({
  name,
  checked,
  onChange,
  title,
  hint,
  sign,
  card,
  extra,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  hint?: string;
  /** The notion's sign, before the title — the radio button is then hidden, the card's frame says it */
  sign?: ReactNode;
  /** The regimes' cards: two columns from 768 */
  card?: boolean;
  extra?: ReactNode;
}) {
  const id = useId();
  return (
    <div className={card ? s.prefsCard : s.prefsRadio} data-on={checked || undefined}>
      <input id={id} type="radio" name={name} checked={checked} onChange={onChange} />
      {sign && <span className={s.prefsCardSign}>{sign}</span>}
      <label htmlFor={id} className={s.prefsChoiceLabel}>
        <span className={s.prefsCardTitle}>{title}</span>
        {hint && <span className={s.prefsCardHint}>{hint}</span>}
      </label>
      {extra}
    </div>
  );
}
