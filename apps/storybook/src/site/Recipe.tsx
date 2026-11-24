import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import {
  BookmarkButton,
  Breadcrumb,
  Button,
  Card,
  defaultChoice,
  dietChoice,
  IngredientList,
  Peek,
  Photo,
  PortionCalculator,
  RecipeMention,
  RecipeSteps,
  Section,
  StampAction,
  StoryCard,
  Tag,
  Waypoint,
  type Ingredient,
  type IngredientChoice,
  NativeNameText,
  shownNativeName,
} from "@atlas-gourmand/ui";
import {
  IconAlertTriangle,
  IconChefHat,
  IconClock,
  IconPencil,
  IconRubberStamp,
  IconVersions,
} from "@tabler/icons-react";
import { ShoppingBasket } from "lucide-react";
import { Icon } from "../icons";
import { optionSign, tagSign } from "./facetIcons";
import { useContent } from "./content";
import type { CookedStamp } from "./data";
import { usePeeks } from "./peeks";
import { SiteLink, useHref } from "./routes";
import { recipeStructuredData, recipeTrail, StructuredData } from "./seo";
import {
  adaptRecipe,
  familyOf,
  hasPage,
  openingChoice,
  recipePage,
  type AdaptedRecipe,
} from "./recipePages";
import { dietLabel } from "./searchModel";
import { ALLERGENS, AVOIDS, REGIMES } from "./journal";
import { useJournal } from "./journalContext";
import { useDishSketch } from "./dishSketches";
import s from "./site.module.css";

/** The recipe a card opens when it has no page of its own — the mockup's example. */
export const EXAMPLE_RECIPE = "pho-bo";

/** The page's main picture loads first (written lowercase for React 18). */
const PRIORITY = { fetchpriority: "high" } as object;

/** How wide the dish's sketch is drawn (`.recipeSketch`: the column, at most 560 px). */
const SKETCH_SIZES = "(max-width: 600px) 100vw, 560px";

/**
 * « Une déclinaison de l'… » rather than « du … »: French elides the article before a vowel or a
 * mute h. The catalog says which sentence each language writes (English writes the same one).
 */
const elides = (title: string) => /^[aeiouyhéèêâîôûœ]/i.test(title);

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

export function Recipe({
  recipeId,
  stamped,
  onStamp,
  onAddToBasket,
  onCook,
  diets,
  allergies = [],
  servings,
  storedChoice,
  onChoice,
}: {
  recipeId: string;
  stamped?: CookedStamp;
  onStamp: () => void;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
  /** « Je cuisine »: the cooking mode, with what the reader chose here and the servings */
  onCook: (adapted: AdaptedRecipe, servings: number) => void;
  /** The diets of the reader's profile: they pick the alternatives when nothing is stored */
  diets: readonly string[];
  /** Among the diets, the reader's allergies: what nothing replaces is said in red */
  allergies?: readonly string[];
  /** The servings the reader's profile opens a recipe with — the recipe's own when absent */
  servings?: number | null;
  /** What the reader left chosen on this recipe, last time */
  storedChoice?: IngredientChoice;
  onChoice: (choice: IngredientChoice) => void;
}) {
  const { t } = useTranslation("recipe");
  const { t: tp } = useTranslation("profile");
  const { isFavorite, toggleFavorite } = useJournal();
  const content = useContent();
  const sketchOf = useDishSketch();
  const sketch = sketchOf(recipeId);
  const { lang, locale, pantry } = content;
  const href = useHref();
  const { peekOf, linked } = usePeeks();
  const lower = (text: string) => text.toLocaleLowerCase(lang);
  const capitalized = (text: string) => text.charAt(0).toLocaleUpperCase(lang) + text.slice(1);

  const card = content.recipes.find((r) => r.id === recipeId)!;
  const page = recipePage(recipeId, locale);
  const family = familyOf(recipeId, locale);
  const mother = family[0];
  const isDaughter = mother.id !== recipeId;
  const motherPage = recipePage(mother.id, locale);
  const [n, setN] = useState(servings ?? page.baseServings);
  const [added, setAdded] = useState(false);

  const opening = openingChoice(page, diets, storedChoice, pantry);
  const choice = storedChoice ?? opening.choice;
  const adapted = adaptRecipe(page, choice, pantry);
  const { picked } = adapted;
  const setChoice = (c: IngredientChoice) => {
    onChoice(c);
    setAdded(false);
  };

  // The diet note: what the profile adapted, or what it couldn't — and a sister that suits.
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
    family.find(
      (r) =>
        r.id !== recipeId &&
        hasPage(r.id) &&
        dietChoice(recipePage(r.id, locale).ingredients, keys, pantry).conflicts.length === 0,
    );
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
          : lower(dietLabel(d, content));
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

  // The preparations still in the selection: made at home, poured as a batch by the basket.
  const made = content.preparations.filter((p) => picked.some((i) => i.ref === p.ref));

  const sisterLink = (id: string, title: string) => (
    <SiteLink className={s.familyLink} lang={card.lang} href={href({ screen: "recipe", id })}>
      {title}
    </SiteLink>
  );
  const sisters = family.filter((r) => r.id !== recipeId && r.id !== mother.id);
  const familyName = motherPage.family?.name ?? lower(mother.title);

  return (
    <main className={s.container}>
      <StructuredData
        data={recipeStructuredData(recipeId, locale)}
        route={{ screen: "recipe", id: recipeId }}
      />
      <Breadcrumb className={s.crumbs} items={recipeTrail(recipeId, locale)} />

      <header className={s.recipeHead}>
        <div className={s.recipeTags}>
          <Tag ink="blue" icon={tagSign(`k:${card.countryCode}`)}>
            {card.country}
            {card.region ? ` · ${card.region}` : ""}
          </Tag>
          {card.tags.map((tag, i) => (
            <Tag key={i} ink={tag.ink} icon={tag.icon}>
              {tag.label}
            </Tag>
          ))}
          <Tag icon={tagSign("total")}>{card.time}</Tag>
          {/* What the reader's choice now meets, and the recipe as written doesn't. */}
          {adapted.newlyMet.map((d) => (
            <Tag key={d} ink="green" icon={tagSign(`diet:${d}`)}>
              {dietLabel(d, content)}
            </Tag>
          ))}
        </div>
        <div className={s.recipeTitleBlock}>
          <h1 className={s.h1Recipe} lang={card.lang}>
            {card.title}
          </h1>
          {/* The dish's name in its own language, when the page gives it another: « 비빔밥 · bibimbap ». */}
          {shownNativeName(card.title, card.native) && (
            <p className={s.recipeNative}>
              <NativeNameText native={card.native!} />
            </p>
          )}
          <p className={s.recipeLead}>{page.lead}</p>
          <div className={s.recipeNote}>{page.difficulty}</div>
          {/* The family, in one line: the sisters a click away, the mother named on a daughter. */}
          {family.length > 1 && (
            <nav className={s.recipeFamily} aria-label={t("family.label", { name: familyName })}>
              <Icon icon={IconVersions} size={16} className={s.recipeFamilySign} />
              <span>
                {isDaughter ? (
                  <>
                    <Trans
                      t={t}
                      i18nKey={elides(mother.title) ? "family.daughterElided" : "family.daughter"}
                      values={{ mother: mother.title, short: page.short }}
                      components={{ mother: sisterLink(mother.id, mother.title) }}
                    />
                    {sisters.length > 0 && <> {t("family.sisters")} </>}
                  </>
                ) : (
                  <>{t("family.alsoAs")} </>
                )}
                {sisters.map((r, i) => (
                  <span key={r.id}>
                    {sisterLink(r.id, r.title)}, {recipePage(r.id, locale).short}
                    {i < sisters.length - 1 ? " · " : "."}
                  </span>
                ))}
              </span>
            </nav>
          )}
          {page.changes && (
            <div className={s.recipeChanges}>
              <p className={s.recipeChangesTitle}>
                <Trans
                  t={t}
                  i18nKey="family.changes"
                  values={{ dish: lower(mother.title) }}
                  components={{ dish: <span lang={mother.lang} /> }}
                />
              </p>
              <ul>
                {page.changes.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}
          {/* The way into the cooking mode: secondary — the page's vermilion button fills the basket.
              Beside it, the ribbon that keeps the recipe among the favorites. */}
          <div className={s.recipeCook}>
            <BookmarkButton
              variant="page"
              pressed={isFavorite(recipeId)}
              onToggle={() => toggleFavorite(recipeId)}
            />
            <Button
              variant="secondary"
              icon={<Icon icon={IconChefHat} />}
              onClick={() => onCook(adapted, n)}
            >
              {t("cook")}
            </Button>
          </div>
        </div>
      </header>

      {/* A single grid for the four blocks: it is what slips the backpack (the
          ingredients card) in between the travel journal and the steps on
          mobile, and puts it back into a sticky column on the right from 1024 up. */}
      <div className={s.recipeLayout}>
        {/* The dish, drawn in the journal at the table where it was served: ink and a
            watercolor wash on the page itself — no frame, no fastener, no tilt. Its caption
            is written under it by the same hand. Until the sketch exists, the striped
            placeholder says what it will show. */}
        <figure className={s.recipeSketch}>
          {sketch.image ? (
            <img
              className={s.recipeSketchImage}
              src={sketch.image.src}
              width={sketch.image.width}
              height={sketch.image.height}
              srcSet={sketch.image.srcSet}
              sizes={SKETCH_SIZES}
              alt={sketch.imageAlt}
              decoding="async"
              {...PRIORITY}
            />
          ) : (
            <span className={s.recipeSketchPlaceholder}>
              {t("sketchPlaceholder", { note: page.sketch.imageNote })}
            </span>
          )}
          <figcaption className={s.recipeSketchCaption}>{page.sketch.caption}</figcaption>
        </figure>

        <div className={s.recipeStory}>
          <StoryCard
            icon={<Icon icon={IconPencil} size={22} />}
            place={page.story.place}
            seed={recipeId}
          >
            {page.story.text}
          </StoryCard>
          {/* The postcard of the place, brought back from the trip and slipped
              beside the story: the mist it tells of, in print. The paperclip pinches
              the outer corner, away from the dish's sketch above. */}
          {page.postcard && (
            <div className={s.recipePostcard}>
              <Photo
                image={page.postcard.image}
                alt={page.postcard.alt}
                postcard
                postcardCaption={page.postcard.printed}
                attach="paperclip"
                attachAt="top-right"
                tilt={2}
                width={300}
                caption={page.postcard.caption}
                seed={recipeId}
              />
            </div>
          )}
          {/* The waypoint extends the story: you've just read where, the map
              shows it — and opens it full size. */}
          <Waypoint
            className={s.recipeWaypoint}
            place={page.place.label}
            countryCode={card.countryCode}
            country={card.country}
            lat={page.place.lat}
            lon={page.place.lon}
            ink={card.ink}
            note={page.place.note}
            href={href({ screen: "map" })}
            seed={recipeId}
          />
        </div>

        <div className={s.recipeAside}>
          <Card className={s.recipeKit}>
            <PortionCalculator
              value={n}
              onChange={(v) => {
                setN(v);
                setAdded(false);
              }}
            />
            <div className={s.asideLabel}>{t("kit.title")}</div>
            {adaptedByDiets && (
              <div className={s.dietNote} data-kind="adapted" role="status">
                <span className={s.dietNoteSign}>{tagSign(`diet:${diets[0]}`)}</span>
                <div>
                  <p className={s.dietNoteTitle}>
                    {t("diet.adapted", { diets: dietNames(diets) })}
                  </p>
                  {swapped.length > 0 && <p>{swapped.join(" · ")}.</p>}
                  <button
                    type="button"
                    className={s.dietNoteLink}
                    onClick={() => setChoice(defaultChoice(page.ingredients))}
                  >
                    {t("diet.asWritten")}
                  </button>
                </div>
              </div>
            )}
            {allergic.length > 0 && (
              <div className={s.dietNote} data-kind="allergy" role="status">
                <span className={s.dietNoteSign}>
                  <Icon icon={IconAlertTriangle} />
                </span>
                <div>
                  <p className={s.dietNoteTitle}>
                    {t("diet.allergy", {
                      count: allergens.length,
                      allergens: dietNames(allergens),
                    })}
                  </p>
                  <p>
                    {t("diet.nothingReplaces", { names: nothingFor(allergic.map((c) => c.name)) })}
                  </p>
                  {suitsAllergies && (
                    <RecipeMention
                      className={s.dietNoteSuggest}
                      title={suitsAllergies.title}
                      lang={suitsAllergies.lang}
                      native={suitsAllergies.native}
                      country={suitsAllergies.country}
                      note={t("diet.suits", { subtitle: lower(suitsAllergies.subtitle) })}
                      {...sketchOf(suitsAllergies.id)}
                      imageNote={suitsAllergies.sketch}
                      href={href({ screen: "recipe", id: suitsAllergies.id })}
                    />
                  )}
                </div>
              </div>
            )}
            {conflicts.length > 0 && (
              <div className={s.dietNote} data-kind="conflict" role="status">
                <span className={s.dietNoteSign}>{tagSign(`diet:${conflictDiets[0]}`)}</span>
                <div>
                  <p className={s.dietNoteTitle}>
                    {t("diet.conflict", { diets: dietNames(conflictDiets) })}
                  </p>
                  <p>{t("diet.nothingReplaces", { names: nothingReplaces })}</p>
                  {suits && (
                    <RecipeMention
                      className={s.dietNoteSuggest}
                      title={suits.title}
                      lang={suits.lang}
                      native={suits.native}
                      country={suits.country}
                      note={t("diet.suits", { subtitle: lower(suits.subtitle) })}
                      {...sketchOf(suits.id)}
                      imageNote={suits.sketch}
                      href={href({ screen: "recipe", id: suits.id })}
                    />
                  )}
                </div>
              </div>
            )}
            <IngredientList
              ingredients={page.ingredients}
              pantry={pantry}
              baseServings={page.baseServings}
              servings={n}
              collapsible
              choice={choice}
              onChoiceChange={setChoice}
              optionIcon={optionSign}
              foodstuffLink={(ref) => {
                const peek = peekOf(ref);
                return peek && { peek };
              }}
            />
            <div className={s.asideCta}>
              <Button
                full
                icon={<Icon icon={ShoppingBasket} />}
                variant={added ? "secondary" : "primary"}
                onClick={() => {
                  onAddToBasket(picked, n, page.baseServings);
                  setAdded(true);
                }}
              >
                {added ? t("basket.added") : t("basket.add", { count: picked.length })}
              </Button>
              {/* A preparation in the selection isn't bought: the reader is told what
                  the button will put in the list in its place. */}
              {made.map((p) => (
                <p key={p.ref} className={s.asideHint}>
                  {t("basket.homemade", { preparation: capitalized(p.the), vessel: p.vessel })}
                </p>
              ))}
            </div>
            {adapted.equipment.length > 0 && (
              <>
                <div className={s.asideLabel}>{t("kit.equipment")}</div>
                <ul className={s.equipment}>
                  {adapted.equipment.map((e, i) => {
                    const peek = e.ref ? peekOf(e.ref) : undefined;
                    return (
                      <li key={e.ref ?? i}>
                        {peek ? <Peek {...peek}>{e.name}</Peek> : e.name}
                        {e.fallback && <span className={s.equipmentFallback}>{e.fallback}</span>}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            <SiteLink className={s.asideLink} href={href({ screen: "convert" })}>
              {t("kit.converter")}
            </SiteLink>
          </Card>
          <Card dashed tilt={-1} className={s.recipeTip}>
            <span className={s.tip}>
              {t("kit.tip", {
                tip: page.tip.charAt(0).toLocaleLowerCase(lang) + page.tip.slice(1),
              })}
            </span>
          </Card>
        </div>

        <section className={s.recipeSteps}>
          <h2 className={s.blockTitle}>{t("steps.title")}</h2>
          {/* What the recipe will ask you to do, in the order it asks — before you start. */}
          {adapted.techniques.length > 0 && (
            <div className={s.recipeGestures}>
              <p className={s.asideLabel}>{t("steps.techniques")}</p>
              <ul className={s.recipeGestureList}>
                {adapted.techniques.map(({ id }) => {
                  const peek = peekOf(id);
                  return (
                    peek && (
                      <li key={id}>
                        <Peek {...peek}>{peek.name}</Peek>
                      </li>
                    )
                  );
                })}
              </ul>
            </div>
          )}
          {/* The steps follow the choice: a removed optional takes its words and its step with it,
              an alternative is cited in its own words — and nothing marks the change. */}
          {/* The steps' titles sit under « La route à suivre »: one level deeper. */}
          <Section>
            <RecipeSteps
              steps={adapted.steps.map((step) => ({
                title: step.title,
                body: linked(step.body),
              }))}
            />
          </Section>
        </section>

        {/* The page's only stamp, and it has to be earned: nothing shows it
            before the recipe has been made. Each declination earns its own, in its own ink. */}
        <section className={s.recipeStampAction}>
          <StampAction
            countryCode={card.countryCode}
            country={card.country}
            region={card.region}
            stamp={card.stamp}
            ink={card.ink}
            shape={card.stampShape}
            icon={<Icon icon={IconRubberStamp} />}
            stamped={!!stamped}
            note={stamped?.date}
            onStamp={onStamp}
            seed={recipeId}
          />
        </section>
      </div>

      {/* The family again, at the foot of the recipe: a vignette per sister. */}
      {family.length > 1 && (
        <nav className={s.familyStrip} aria-label={t("family.stripLabel", { name: familyName })}>
          <h2 className={s.familyTitle}>
            <Trans
              t={t}
              i18nKey="family.title"
              values={{ name: familyName }}
              components={{ dish: <span lang={motherPage.family?.lang} /> }}
            />
          </h2>
          <ul className={s.familyCards}>
            {family.map((r) => (
              <li key={r.id}>
                <SiteLink
                  className={s.familyCard}
                  aria-current={r.id === recipeId ? "page" : undefined}
                  href={href({ screen: "recipe", id: r.id })}
                >
                  <span className={s.familyThumb} aria-hidden="true" />
                  <span className={s.familyText}>
                    <span className={s.familyName} lang={r.lang}>
                      {r.title}
                    </span>
                    {shownNativeName(r.title, r.native) && (
                      <span className={s.familyNative}>
                        <NativeNameText native={r.native!} />
                      </span>
                    )}
                    <span className={s.familyMeta}>
                      <span>{recipePage(r.id, locale).short} ·</span>
                      <Icon icon={IconClock} size={14} className={s.familyClock} />
                      <span>{r.time}</span>
                    </span>
                    {r.id === mother.id && (
                      <span className={s.familyOrigin}>{t("family.original")}</span>
                    )}
                  </span>
                </SiteLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </main>
  );
}
