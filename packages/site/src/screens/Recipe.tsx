import { useState, type ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import {
  BookmarkButton,
  Breadcrumb,
  Button,
  ButtonLink,
  Card,
  defaultChoice,
  IngredientList,
  Link,
  NativeNameText,
  Peek,
  Photo,
  PortionCalculator,
  RecipeSteps,
  Section,
  shownNativeName,
  StampAction,
  StoryCard,
  Tag,
  Waypoint,
  type Gender,
  type Ingredient,
  type ImageSource,
  type IngredientChoice,
  type CountrySubdivisions,
  type WorldCountry,
  grammarOf,
} from "@atlas-gourmand/ui";
import {
  IconCheck,
  IconChefHat,
  IconClock,
  IconPencil,
  IconRubberStamp,
  IconVersions,
} from "@tabler/icons-react";
import { ShoppingBasket } from "lucide-react";
import { Icon } from "../icons";
import { useHrefOf } from "../frame/Header";
import { optionSign, tagSign } from "../signs/facetIcons";
import { adaptRecipe } from "../content/adapt";
import type { OvenWords } from "../content/marks";
import type { CookedStamp } from "../journal";
import type { RecipeData } from "../slices/recipe";
import { recipeTrail, type TrailStep } from "../slices/trail";
import { fillSlots, writtenList } from "./lists";
import { linkedWords, usePeekOf, type PeekWarning } from "./peeks";
import { StepText } from "./StepText";
import shared from "./page.module.css";
import s from "./recipe.module.css";

/** The page's main picture loads first. */
const PRIORITY = { fetchPriority: "high" } as const;

/** How wide the dish's sketch is drawn (`.recipeSketch`: the column, at most 560 px). */
const SKETCH_SIZES = "(max-width: 600px) 100vw, 560px";
/** How wide a family vignette's sketch is drawn (`.familyThumb`). */
const FAMILY_THUMB_SIZES = "64px";
/** The postcard's width at most: below it, the page container's whole width. */
const POSTCARD_WIDTH = 880;
/** An upright card's width at most: narrower, so it never towers over the page. */
const UPRIGHT_POSTCARD_WIDTH = 480;

/** Whether a picture stands upright — known from its size, a bare URL counting as lying down. */
const upright = (image: ImageSource) =>
  typeof image !== "string" && !!image.width && !!image.height && image.height > image.width;

/** A choice and the servings, as one key: the same lines kept and swapped, the same count. */
function keyOf(c: IngredientChoice, servings: number) {
  const on = (o: Record<string, unknown>) =>
    Object.entries(o)
      .filter(([, v]) => v)
      .sort();
  return JSON.stringify([on(c.picks), on(c.off), on(c.groupsOff), servings]);
}

/**
 * A recipe's page: its tags, its title, its family, the dish's sketch, the travel journal (the
 * story, the waypoint), the backpack (servings, ingredients, utensils), the steps, the stamp the
 * cook earns at the foot, then the postcard of the place across the page. It reads its slice (`recipeData`) and nothing else of
 * the content.
 *
 * What the site doesn't have yet comes from the app, through props and slots — the previews, the
 * map, the converter, the favorites, the basket, the notes the reader's profile writes: absent,
 * nothing is drawn and no room is kept. The reader's choice and the servings are the app's to keep
 * when it hands them with their callback; otherwise the page keeps its own, opening on the recipe
 * as the journal writes it.
 */
export interface RecipeProps {
  data: RecipeData;
  /** The recipe's stamp, once earned */
  stamped?: CookedStamp;
  onStamp: () => void;
  /** The reader's choice — kept by the app when given with `onChoice` */
  choice?: IngredientChoice;
  onChoice?: (choice: IngredientChoice) => void;
  /** The servings — kept by the app when given with `onServings`, the page's first count otherwise */
  servings?: number;
  onServings?: (servings: number) => void;
  /** What the reader's profile adds to a preview's card (one of their allergens) */
  peekWarning?: PeekWarning;
  /** How the oven temperatures read — the journal's own when absent */
  ovenWords?: OvenWords;
  /** The map's page: the waypoint leads there */
  mapHref?: string;
  /**
   * The outlines the waypoint draws (`waypointOutlines` for the card's country and the page's
   * place, from `@atlas-gourmand/ui/world-map`), carried by the page — absent, the registry's,
   * which that entry fills on import
   */
  outlines?: Readonly<Record<string, WorldCountry>>;
  /**
   * The inner boundaries the waypoint draws in a detailed country (`waypointBorders`, from
   * `@atlas-gourmand/ui/subdivisions`), carried by the page — absent, the registry's, which that
   * entry fills on import
   */
  borders?: Readonly<Record<string, CountrySubdivisions>>;
  /** The converter's page: an aside under the backpack leads there */
  converterHref?: string;
  /** The ribbon that keeps the recipe among the favorites */
  favorite?: { pressed: boolean; onToggle: () => void };
  /** The basket: the backpack's button pours the lines kept into it */
  onAddToBasket?: (items: Ingredient[], servings: number, baseServings: number) => void;
  /** What the reader's profile says of the recipe, at the head of the ingredients */
  dietNotes?: ReactNode;
  /** The trail's steps between home and the dish */
  trail?: readonly TrailStep[];
  /** What the app writes into the page for a crawler, first in its `main` */
  structuredData?: ReactNode;
}

export function Recipe({
  data,
  stamped,
  onStamp,
  choice: givenChoice,
  onChoice,
  servings: givenServings,
  onServings,
  peekWarning,
  ovenWords,
  mapHref,
  outlines,
  borders,
  converterHref,
  favorite,
  onAddToBasket,
  dietNotes,
  trail,
  structuredData,
}: RecipeProps) {
  const { t } = useTranslation("recipe");
  const hrefOf = useHrefOf();
  const { card, page, pantry, lang, family, familyName, sketch } = data;
  const href = (route: Parameters<typeof hrefOf>[0]) => hrefOf(route, lang);
  const lower = (text: string) => text.toLocaleLowerCase(lang);
  const capitalized = (text: string) => text.charAt(0).toLocaleUpperCase(lang) + text.slice(1);

  // The choice and the servings: the app's when it keeps them, the page's own otherwise.
  const [ownChoice, setOwnChoice] = useState(() => givenChoice ?? defaultChoice(page.ingredients));
  const [ownServings, setOwnServings] = useState(() => givenServings ?? page.baseServings);
  const choice = onChoice && givenChoice ? givenChoice : ownChoice;
  const n = onServings && givenServings !== undefined ? givenServings : ownServings;
  const setChoice = (c: IngredientChoice) => {
    setOwnChoice(c);
    onChoice?.(c);
  };
  const setN = (v: number) => {
    setOwnServings(v);
    onServings?.(v);
  };
  // What was poured into the basket, as long as nothing changed since.
  const [added, setAdded] = useState<string>();
  const isAdded = added === keyOf(choice, n);

  const adapted = adaptRecipe(page, choice, pantry);
  const { picked } = adapted;
  // The previews the page carries: a mark, a line, a utensil or a gesture without one reads plain.
  const peekOf = usePeekOf(data.peeks, lang, peekWarning);
  /** A text with its marks read: previews where there are some, plain words otherwise. */
  const linked = (text: string): ReactNode => linkedWords(text, peekOf, ovenWords);

  // The preparations still in the selection: made at home, poured as a batch by the basket.
  const made = data.preparations.filter((pr) => picked.some((i) => i.ref === pr.ref));

  const mother = family[0];
  const isDaughter = !!mother && mother.id !== card.id;
  // Each name in its own language, as the vignettes write it.
  const sisterLink = ({ id, title, lang }: { id: string; title: string; lang?: string }) => (
    <Link className={s.familyLink} lang={lang} href={href({ screen: "recipe", id })}>
      {title}
    </Link>
  );
  const sisters = family.filter((r) => r.id !== card.id && r.id !== mother?.id);
  const grammar = grammarOf(data.locale);
  /**
   * The sentence before a name: « du phở », « de la flamiche », « de l'ossobuco » — the grammar
   * says which, from the name and its gender.
   */
  const article = <K extends "label" | "daughter" | "changes" | "stripLabel" | "title">(
    key: `family.${K}`,
    { name, gender }: { name: string; gender: Gender },
  ) => {
    const form = grammar.article(name, gender);
    return form === "elided"
      ? (`${key}Elided` as const)
      : form === "feminine"
        ? (`${key}Feminine` as const)
        : key;
  };

  return (
    // `contenu`: where the skip link leads, should the page run no script.
    <main id="contenu" className={shared.container}>
      {structuredData}
      <Breadcrumb
        className={shared.crumbs}
        items={recipeTrail(data, trail).map((step) => ({
          label: step.label,
          lang: step.lang,
          href: step.route && href(step.route),
        }))}
      />

      <header className={s.recipeHead}>
        <div className={s.recipeTags}>
          <Tag ink="blue" icon={tagSign(`k:${card.countryCode}`)}>
            {card.country}
            {card.region ? ` · ${card.region}` : ""}
          </Tag>
          {card.tags.map((tag, i) => (
            <Tag key={i} ink={tag.ink} icon={tagSign(tag.sign)}>
              {tag.label}
            </Tag>
          ))}
          <Tag icon={tagSign("total")}>{card.time}</Tag>
          {/* What the reader's choice now meets, and the recipe as written doesn't. */}
          {adapted.newlyMet.map((d) => (
            <Tag key={d} ink="green" icon={tagSign(`diet:${d}`)}>
              {data.diets[d]}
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
          {family.length > 1 && familyName && (
            <nav
              className={s.recipeFamily}
              aria-label={t(article("family.label", familyName), { name: familyName.name })}
            >
              <Icon icon={IconVersions} size={16} className={s.recipeFamilySign} />
              <span>
                {isDaughter && data.mother && (
                  <Trans
                    t={t}
                    i18nKey={article("family.daughter", {
                      name: mother.title,
                      gender: data.mother.gender,
                    })}
                    values={{ mother: mother.title, short: page.short }}
                    components={{ mother: sisterLink(mother) }}
                  />
                )}
                {isDaughter && sisters.length > 0 && " "}
                {sisters.length > 0 &&
                  fillSlots(
                    t(isDaughter ? "family.sisters" : "family.alsoAs", {
                      list: writtenList(sisters.length, grammar, data.locale),
                    }),
                    sisters.map((r) => (
                      <Trans
                        key={r.id}
                        t={t}
                        i18nKey="family.sister"
                        values={{ title: r.title, short: r.short }}
                        components={{ sister: sisterLink(r) }}
                      />
                    )),
                  )}
              </span>
            </nav>
          )}
          {page.changes && data.mother && (
            <div className={s.recipeChanges}>
              <p className={s.recipeChangesTitle}>
                <Trans
                  t={t}
                  i18nKey={article("family.changes", {
                    name: data.mother.title,
                    gender: data.mother.gender,
                  })}
                  values={{ dish: lower(data.mother.title) }}
                  components={{ dish: <span lang={data.mother.lang} /> }}
                />
              </p>
              <ul>
                {page.changes.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}
          {/* The way into the cooking mode, its own page: secondary — the page's vermilion button
              fills the basket. Beside it, the ribbon that keeps the recipe among the favorites. */}
          <div className={s.recipeCook}>
            {favorite && (
              <BookmarkButton
                variant="page"
                pressed={favorite.pressed}
                onToggle={favorite.onToggle}
              />
            )}
            <ButtonLink
              variant="secondary"
              icon={<Icon icon={IconChefHat} />}
              href={href({ screen: "cook", id: card.id })}
            >
              {t("cook")}
            </ButtonLink>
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
          {sketch ? (
            <img
              className={s.recipeSketchImage}
              src={sketch.src}
              width={sketch.width}
              height={sketch.height}
              srcSet={sketch.srcSet}
              sizes={SKETCH_SIZES}
              alt={sketch.alt}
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
            seed={card.id}
          >
            {page.story.text}
          </StoryCard>
          {/* The waypoint extends the story: you've just read where, the map
              shows it — and, where there is one, opens it full size. Its
              framing is the default one, which the site's loader picks the
              outlines for (`waypointOutlines`) and the boundaries
              (`waypointBorders`), with its terroir framed whole: a `frame` or
              a `ratio` given here goes there too, or a country goes missing. */}
          <Waypoint
            place={page.place.label}
            countryCode={card.countryCode}
            country={card.country}
            lat={page.place.lat}
            lon={page.place.lon}
            ink={card.ink}
            note={page.place.note}
            href={mapHref}
            outlines={outlines}
            borders={borders}
            terroir={data.terroir}
            seed={card.id}
          />
        </div>

        <div className={s.recipeAside}>
          <Card className={s.recipeKit}>
            <PortionCalculator value={n} onChange={setN} />
            <div className={s.asideLabel}>{t("kit.title")}</div>
            {dietNotes}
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
            {onAddToBasket && (
              <div className={s.asideCta}>
                <Button
                  full
                  icon={<Icon icon={isAdded ? IconCheck : ShoppingBasket} />}
                  variant={isAdded ? "secondary" : "primary"}
                  onClick={() => {
                    onAddToBasket(picked, n, page.baseServings);
                    setAdded(keyOf(choice, n));
                  }}
                >
                  {isAdded ? t("basket.added") : t("basket.add", { count: picked.length })}
                </Button>
                {/* A preparation in the selection isn't bought: the reader is told what
                    the button will put in the list in its place. */}
                {made.map((pr) => (
                  <p key={pr.ref} className={s.asideHint}>
                    {t("basket.homemade", { preparation: capitalized(pr.the), vessel: pr.vessel })}
                  </p>
                ))}
              </div>
            )}
            {adapted.equipment.length > 0 && (
              <>
                <div className={s.asideLabel}>{t("kit.equipment")}</div>
                <ul className={shared.equipment}>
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
            {converterHref && (
              <Link className={s.asideLink} href={converterHref}>
                {t("kit.converter")}
              </Link>
            )}
          </Card>
          <Card dashed tilt={-1} className={s.recipeTip}>
            <span className={shared.tip}>
              {t("kit.tip", {
                tip: page.tip.charAt(0).toLocaleLowerCase(lang) + page.tip.slice(1),
              })}
            </span>
          </Card>
        </div>

        <section className={s.recipeSteps}>
          <h2 className={shared.blockTitle}>{t("steps.title")}</h2>
          {/* What the recipe will ask you to do, in the order it asks — before you start. */}
          {adapted.techniques.length > 0 && (
            <div className={s.recipeGestures}>
              <p className={s.asideLabel}>{t("steps.techniques")}</p>
              <ul className={s.recipeGestureList}>
                {adapted.techniques.map(({ id }) => {
                  const peek = peekOf(id);
                  const name = peek?.name ?? data.techniques[id];
                  return (
                    name && <li key={id}>{peek ? <Peek {...peek}>{peek.name}</Peek> : name}</li>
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
                body: <StepText body={step.body} words={linked} />,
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
            seed={card.id}
          />
        </section>
      </div>

      {/* The old postcard of the place, taped across the foot of the recipe, after the stamp.
          Outside the grid — the side column is the taller of the two, and a block in its last row
          would pass behind the backpack. Nearly straight, held by two kraft tapes on its top
          corners, as a large print is; lazy, the dish's sketch staying the page's one priority
          picture. A real card is shown as it is — its ratio, its paper, its printed legend, no
          aging added —, upright ones narrower; a photograph is aged into a postcard. A
          historical picture's credit is printed under it. */}
      {page.postcard && (
        <figure className={s.recipePostcard}>
          <Photo
            image={page.postcard.image}
            alt={page.postcard.alt}
            {...(page.postcard.kind === "photo"
              ? { postcard: true, postcardCaption: page.postcard.printed }
              : {})}
            attach="tape"
            attachAt="corners"
            attachFinish="kraft"
            tilt={0.5}
            width={upright(page.postcard.image) ? UPRIGHT_POSTCARD_WIDTH : POSTCARD_WIDTH}
            caption={page.postcard.caption}
            seed={card.id}
          />
          {page.postcard.credit && (
            <figcaption className={s.postcardCredit}>{page.postcard.credit}</figcaption>
          )}
        </figure>
      )}

      {/* The family again, at the foot of the recipe: a vignette per sister. */}
      {family.length > 1 && familyName && (
        <nav
          className={s.familyStrip}
          aria-label={t(article("family.stripLabel", familyName), { name: familyName.name })}
        >
          <h2 className={s.familyTitle}>
            <Trans
              t={t}
              i18nKey={article("family.title", familyName)}
              values={{ name: familyName.name }}
              components={{ dish: <span lang={familyName.lang} /> }}
            />
          </h2>
          <ul className={s.familyCards}>
            {family.map((r) => (
              <li key={r.id}>
                <Link
                  className={s.familyCard}
                  aria-current={r.id === card.id ? "page" : undefined}
                  href={href({ screen: "recipe", id: r.id })}
                >
                  {/* The dish's sketch, flat, cut square. Its alt stays empty: the dish is named
                      right beside it, and the link's name is those words alone. */}
                  {r.sketch ? (
                    <img
                      className={s.familyThumb}
                      src={r.sketch.src}
                      width={r.sketch.width}
                      height={r.sketch.height}
                      srcSet={r.sketch.srcSet}
                      sizes={FAMILY_THUMB_SIZES}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className={s.familyThumb} aria-hidden="true" />
                  )}
                  <span className={shared.familyText}>
                    <span className={s.familyName} lang={r.lang}>
                      {r.title}
                    </span>
                    {shownNativeName(r.title, r.native) && (
                      <span className={s.familyNative}>
                        <NativeNameText native={r.native!} />
                      </span>
                    )}
                    <span className={shared.familyMeta}>
                      <span>{r.short}&nbsp;·</span>
                      <span className={shared.familyTime}>
                        <Icon icon={IconClock} size={14} className={shared.familyClock} />
                        <span>{r.time}</span>
                      </span>
                    </span>
                    {r.id === mother.id && (
                      <span className={s.familyOrigin}>{t("family.original")}</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </main>
  );
}

// What the reader's profile says of the page: the diet note, and the choice a recipe opens with.
export { DietNotes } from "./DietNotes";
export { openingChoice } from "../content/adapt";
