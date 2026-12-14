import { useState } from "react";
import { useTranslation } from "react-i18next";
import { IconDownload, IconLink, IconShare } from "@tabler/icons-react";
import {
  Breadcrumb,
  Button,
  Card,
  FilterChips,
  LuggageLabel,
  RecipeMention,
  Section,
} from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import { useLang } from "../i18n";
import { countryZone, formatStampDate, recipeStructures } from "@atlas-gourmand/site/content";
import { useContent, useDishSketch } from "./content";
import {
  LABEL_FAMILIES,
  labelOf,
  labelPicture,
  labelStructures,
  recipeGestures,
  type LabelFamily,
  type LabelState,
} from "./labels";
import { luggageProps, useLabelWords, useVia } from "./journalUi";
import { absolute, hrefOf, SiteLink, useHref } from "./routes";
import { saveLabelImage } from "./shareImage";
import shared from "@atlas-gourmand/site/page.module.css";
import s from "./site.module.css";

/** The width a label takes on the trunk, by its cut. */
const TRUNK_WIDTH = { round: 118, oval: 150, rect: 150, tall: 104 } as const;

/**
 * « Tes étiquettes » — every label of the catalog pasted on the trunk: the ones earned tilted from
 * their seed, the others a dashed slot with their condition and how far along, the secret ones a
 * « ? » and a hint. A press shows one up close beside the trunk, with its date and what earned it,
 * and the ways to share it.
 */
export function Labels({
  states,
  storeName,
}: {
  states: LabelState[];
  storeName: (id: string) => string;
}) {
  const { t } = useTranslation("labels");
  const { t: tp } = useTranslation("account");
  const { locale } = useContent();
  const href = useHref();
  const words = useLabelWords();
  const via = useVia(storeName);
  const [family, setFamily] = useState<LabelFamily | "all">("all");
  const earned = states.filter((x) => x.earned);
  const [selected, setSelected] = useState(
    () =>
      [...earned].sort((a, b) => b.earned!.date.localeCompare(a.earned!.date))[0]?.id ??
      states[0].id,
  );
  const shown = states.filter((x) => family === "all" || labelOf(x.id)!.family === family);
  const sel = states.find((x) => x.id === selected) ?? states[0];
  const selLabel = labelOf(sel.id)!;
  const secretHidden = selLabel.secret && !sel.earned;

  return (
    <main className={shared.container}>
      <Breadcrumb
        className={shared.crumbs}
        items={[
          { label: tp("menu.journal"), href: href({ screen: "profile" }) },
          { label: t("page.title") },
        ]}
      />
      <header className={s.labelsHead}>
        <div>
          <h1 className={s.h1Page}>{t("page.title")}</h1>
          <p className={s.lead}>
            {t("page.lede", { n: earned.length, of: labelStructures.length })}
          </p>
        </div>
        <FilterChips
          label={t("page.families")}
          options={[
            { id: "all", label: t("page.all") },
            ...LABEL_FAMILIES.map((f) => ({ id: f, label: t(`families.${f}`) })),
          ]}
          selected={[family]}
          onToggle={(id) => setFamily(id as LabelFamily | "all")}
        />
      </header>
      <div className={s.labelsLayout}>
        <ul className={s.trunk} role="list">
          {shown.map((x) => {
            const label = labelOf(x.id)!;
            const title = words.title(x.id);
            const name = label.secret && !x.earned ? t("secret") : title;
            // The button is named by what it shows under the label: its name, its date — or, for
            // a label still to earn, how far along it is, said aloud only.
            return (
              <li key={x.id} className={s.trunkSlot}>
                <button
                  type="button"
                  className={s.trunkButton}
                  aria-pressed={x.id === selected}
                  onClick={() => setSelected(x.id)}
                >
                  <span aria-hidden="true">
                    <LuggageLabel
                      {...luggageProps(x, title, words.cond(x.id))}
                      width={TRUNK_WIDTH[label.shape]}
                    />
                  </span>
                  <span className={s.labelName}>{name}</span>
                  {x.earned ? (
                    <span className={s.labelHand}>{formatStampDate(x.earned.date, locale)}</span>
                  ) : (
                    !label.secret && (
                      <span className={s.visuallyHidden}>
                        {t("progress", { n: x.progress.n, of: x.progress.of })}
                      </span>
                    )
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <Card className={s.labelDetail}>
          <span className={s.eyebrow}>{t(`families.${selLabel.family}`)}</span>
          <LuggageLabel
            {...luggageProps(sel, words.title(sel.id), words.cond(sel.id))}
            width={200}
            tilt={sel.earned ? -3 : undefined}
          />
          <h2 className={s.labelDetailTitle}>{secretHidden ? t("secret") : words.title(sel.id)}</h2>
          {!secretHidden && <p>{words.cond(sel.id)}</p>}
          {sel.earned && (
            <>
              <p className={s.labelHandBig}>
                {t("earnedOn", { date: formatStampDate(sel.earned.date, locale) })}
                {via(sel.earned.via) && (
                  <>
                    <br />
                    {via(sel.earned.via)}
                  </>
                )}
              </p>
              <ShareLabel id={sel.id} />
            </>
          )}
          {!sel.earned && !selLabel.secret && (
            <>
              <p className={s.labelProgress}>
                {t("progress", { n: sel.progress.n, of: sel.progress.of })}
              </p>
              <SiteLink className={s.moreLink} href={href({ screen: "label", id: sel.id })}>
                {t("leadsTo")}
              </SiteLink>
            </>
          )}
          {secretHidden && <p className={s.labelHandBig}>{words.hint(sel.id)}</p>}
        </Card>
      </div>
    </main>
  );
}

/** Share a label: the system's share sheet when there is one, else its link copied; or its image saved. */
function ShareLabel({ id }: { id: string }) {
  const { t } = useTranslation("labels");
  const { t: ts } = useTranslation();
  const lang = useLang();
  const words = useLabelWords();
  const [copied, setCopied] = useState(false);
  // The clipboard refused (a browser that won't let the page write to it): the link is shown, selected.
  const [manual, setManual] = useState(false);
  const url = absolute(hrefOf({ screen: "label", id }, lang));
  const title = words.title(id);
  const share = async () => {
    const text = t("shareText", { title });
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch (e) {
      // The reader closed the share sheet: nothing to say. The clipboard refused: show the link.
      if (!(e instanceof DOMException && e.name === "AbortError")) setManual(true);
    }
  };
  const canShare = typeof navigator !== "undefined" && !!navigator.share;
  return (
    <div className={s.labelShare}>
      <Button
        variant="secondary"
        full
        icon={<Icon icon={canShare ? IconShare : IconLink} />}
        onClick={share}
      >
        {canShare ? t("share") : t("copyLink")}
      </Button>
      <Button
        variant="ghost"
        full
        icon={<Icon icon={IconDownload} />}
        onClick={() =>
          saveLabelImage(
            id,
            { title, line: t("imageLine"), tagline: ts("brand.tagline") },
            labelOf(id)!.slugs[lang],
          )
        }
      >
        {t("saveImage")}
      </Button>
      {manual && (
        <input
          className={s.authInput}
          readOnly
          value={url}
          aria-label={t("linkLabel")}
          onFocus={(e) => e.currentTarget.select()}
          // eslint-disable-next-line jsx-a11y/no-autofocus -- shown in answer to the reader's press: the link is there to be copied
          autoFocus
        />
      )}
      <span className={s.visuallyHidden} role="status">
        {copied ? t("copied") : ""}
      </span>
      {copied && (
        <span className={s.labelCopied} aria-hidden="true">
          {t("copied")}
        </span>
      )}
    </div>
  );
}

/**
 * The recipes that lead to a label — for the ones a recipe can earn: the gestures, a zone, a family.
 * The few shown come from different families and different countries.
 */
function leadsTo(id: string): string[] {
  const recipes = recipeStructures.filter((r) => !r.mother);
  const gesture = {
    "sharp-blade": "cut",
    "golden-pestle": "pound",
    patience: "keep",
    "light-hand": "bind",
  }[id];
  let found: string[] = [];
  if (gesture)
    found = recipes.filter((r) => recipeGestures(r.id).includes(gesture as "cut")).map((r) => r.id);
  else if (id === "southeast-asia")
    found = recipes.filter((r) => countryZone[r.countryCode] === "southeast-asia").map((r) => r.id);
  else if (id === "whole-family") found = ["pho-bo"];
  const countries = new Set<string>();
  return found
    .filter((rid) => {
      const cc = recipeStructures.find((r) => r.id === rid)!.countryCode;
      if (countries.has(cc)) return false;
      countries.add(cc);
      return true;
    })
    .slice(0, 3);
}

/**
 * A label's public page — the same for everyone: the label, what it takes, the recipes that lead
 * there. No name, no date, no profile: sharing a label shares nothing of the reader.
 */
export function LabelPage({ id, signedIn }: { id: string; signedIn: boolean }) {
  const { t } = useTranslation("labels");
  const content = useContent();
  const sketchOf = useDishSketch();
  const href = useHref();
  const words = useLabelWords();
  const label = labelOf(id)!;
  const recipes = leadsTo(id).flatMap((rid) => content.recipes.find((r) => r.id === rid) ?? []);
  return (
    <main className={`${shared.container} ${s.labelPublic}`}>
      <span className={s.eyebrow}>
        {t("public.eyebrow", { family: t(`families.${label.family}`) })}
      </span>
      <LuggageLabel
        name={words.title(id)}
        shape={label.shape}
        ink={label.ink}
        seed={label.id}
        {...labelPicture(id)}
        width={240}
        tilt={-3}
      />
      <h1 className={s.h1Page}>{words.title(id)}</h1>
      <p className={s.lead}>{words.lede(id)}</p>
      {recipes.length > 0 && (
        <section className={s.labelPublicRecipes}>
          <h2 className={shared.blockTitle}>{t("leadsTo")}</h2>
          <Section>
            {recipes.map((r) => (
              <RecipeMention
                key={r.id}
                title={r.title}
                lang={r.lang}
                native={r.native}
                country={r.country}
                note={r.subtitle}
                {...sketchOf(r.id)}
                imageNote={r.sketch}
                href={href({ screen: "recipe", id: r.id })}
              />
            ))}
          </Section>
        </section>
      )}
      {!signedIn && (
        <SiteLink className={s.linkButtonPrimary} href={href({ screen: "signup" })}>
          {t("public.cta")}
        </SiteLink>
      )}
    </main>
  );
}
