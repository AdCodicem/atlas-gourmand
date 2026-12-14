import { useState } from "react";
import { useTranslation } from "react-i18next";
import { IconCloud } from "@tabler/icons-react";
import {
  Card,
  NativeNameText,
  RecipeCard,
  Section,
  shownNativeName,
  Stamp,
} from "@atlas-gourmand/ui";
import { Icon } from "../icons";
import {
  formatStampDate,
  recipeStructures,
  type CookedStamp,
  type DemoRecipe,
} from "@atlas-gourmand/site/content";
import { useContent, useDishSketch } from "./content";
import type { Account } from "./auth";
import type { JournalData } from "./journal";
import { earnedLabels, labelStructures, type LabelState } from "./labels";
import { useFavoriteProps } from "./journalContext";
import { JournalTabs, LabelFigure } from "./journalUi";
import { SiteLink, useHref } from "./routes";
import { signedTags } from "@atlas-gourmand/site";
import shared from "@atlas-gourmand/site/page.module.css";
import s from "./site.module.css";

/** How many favorites and labels the page shows before « Les N favoris ». */
const SHOWN = 3;
/** Every country the journal's recipes come from — the passport's « / 24 ». */
const COUNTRIES = new Set(recipeStructures.map((r) => r.countryCode)).size;

/**
 * « Ton carnet » — the passport's identity page: who keeps it, what the history says (real numbers,
 * counted from the journal), the last labels pasted on the trunk, the stamps, the favorites and the
 * recipes cooked most. Without an account it all works on the device, and a banner says so.
 */
export function Profile({
  account,
  journal,
  states,
  storeName,
}: {
  account?: Account;
  journal: JournalData;
  states: LabelState[];
  storeName: (id: string) => string;
}) {
  const { t } = useTranslation("profile");
  const { t: ta } = useTranslation("account");
  const content = useContent();
  const sketchOf = useDishSketch();
  const { recipes, locale } = content;
  const href = useHref();
  const favoriteOf = useFavoriteProps();
  const signUp = ta("menu.signUp");
  const signIn = ta("menu.signIn");
  const [allFavorites, setAllFavorites] = useState(false);

  const recipe = (id: string) => recipes.find((r) => r.id === id);
  const journalStamps = journal.cooked
    .map((c) => ({ stamp: c, recipe: recipe(c.id) }))
    .filter((e): e is { stamp: CookedStamp; recipe: DemoRecipe } => !!e.recipe);
  const countries = new Set(journalStamps.map((e) => e.recipe.countryCode)).size;
  const earned = earnedLabels(states);
  const stats: Array<[string, string, string | undefined, string]> = [
    ["countries", `${countries}`, `/ ${COUNTRIES}`, t("stats.countries", { count: countries })],
    [
      "recipes",
      `${journalStamps.length}`,
      undefined,
      t("stats.recipes", { count: journalStamps.length }),
    ],
    [
      "labels",
      `${earned.length}`,
      `/ ${labelStructures.length}`,
      t("stats.labels", { count: earned.length }),
    ],
    [
      "lists",
      `${journal.history.listsDone.length}`,
      undefined,
      t("stats.lists", { count: journal.history.listsDone.length }),
    ],
  ];
  const favorites = journal.favorites.flatMap((id) => recipe(id) ?? []);
  const shownFavorites = allFavorites ? favorites : favorites.slice(0, SHOWN);
  // The recipes cooked most, then the most recent: what to make again soon.
  const again = [...journalStamps]
    .sort(
      (a, b) =>
        (journal.cookedTimes[b.recipe.id] ?? 1) - (journal.cookedTimes[a.recipe.id] ?? 1) ||
        b.stamp.date.localeCompare(a.stamp.date),
    )
    .slice(0, SHOWN);
  const name = account?.name;

  return (
    <main className={shared.container}>
      {!account && (
        <div className={s.accountBanner} data-kind="info" role="note">
          <Icon icon={IconCloud} size={20} />
          <div className={s.accountBannerBody}>
            <p>{t("pitch")}</p>
            <div className={s.accountBannerActions}>
              <SiteLink className={s.linkButton} href={href({ screen: "signup" })}>
                {signUp}
              </SiteLink>
              <SiteLink className={s.linkButtonGhost} href={href({ screen: "signin" })}>
                {signIn}
              </SiteLink>
            </div>
          </div>
        </div>
      )}
      <header className={s.journalHead}>
        {/* The passport photo, stapled to the page — or its striped placeholder. */}
        <div className={s.passportPhoto}>
          {account?.photo ? (
            <img src={account.photo} alt="" />
          ) : (
            <span className={s.passportPhotoPh} aria-hidden="true">
              {t("head.photo", { name: name ?? "?" })}
            </span>
          )}
          <span className={s.staple} aria-hidden="true" />
          {account && (
            <SiteLink className={s.passportPhotoLink} href={href({ screen: "account" })}>
              {t("head.photoChange")}
            </SiteLink>
          )}
        </div>
        <div className={s.journalHeadText}>
          <h1 className={s.h1Page}>{name ? t("head.titleNamed", { name }) : t("head.title")}</h1>
          <span className={s.profileSince}>
            {account
              ? t("head.since", { date: formatStampDate(account.since, locale) })
              : t("head.device")}
          </span>
        </div>
      </header>
      <JournalTabs current="profile" />

      <div className={s.statGrid}>
        {stats.map(([id, n, of, l]) => (
          <Card key={id} className={s.statTile}>
            <div className={s.statN}>
              {n}
              {of && <span className={s.statOf}> {of}</span>}
            </div>
            <div className={s.statLabel}>{l}</div>
          </Card>
        ))}
      </div>

      <section className={s.journalSection}>
        <div className={s.journalSectionHead}>
          <h2 className={shared.blockTitle}>{t("labels.latest")}</h2>
          <SiteLink className={s.moreLink} href={href({ screen: "labels" })}>
            {t("labels.all", { n: earned.length, of: labelStructures.length })}
          </SiteLink>
        </div>
        {earned.length > 0 ? (
          <Card className={s.labelShelf}>
            {earned.slice(0, SHOWN).map((l) => (
              <LabelFigure key={l.id} state={l} width={170} storeName={storeName} />
            ))}
          </Card>
        ) : (
          <p className={s.journalEmpty}>{t("labels.none")}</p>
        )}
      </section>

      <section className={s.journalSection}>
        <h2 className={shared.blockTitle}>{t("passport.title")}</h2>
        {journalStamps.length > 0 ? (
          <Card style={{ backgroundImage: "var(--texture-paper)" }}>
            <ul className={s.stampLog}>
              {journalStamps.map(({ stamp, recipe: r }) => (
                <li key={stamp.id} className={s.stampLogItem}>
                  {/* The stamp a recipe earned grows from the recipe's id, as on its page. */}
                  <Stamp
                    countryCode={r.countryCode}
                    country={r.country}
                    region={r.region}
                    {...r.stamp}
                    readAs={{ country: r.country, region: r.region }}
                    ink={r.ink}
                    shape={r.stampShape}
                    seed={r.id}
                    size={96}
                    tilt={-2}
                    worn="heavy"
                  />
                  <span className={s.stampLogTitle} lang={r.lang}>
                    {r.title}
                  </span>
                  {shownNativeName(r.title, r.native) && (
                    <span className={s.stampLogNative}>
                      <NativeNameText native={r.native!} />
                    </span>
                  )}
                  <span className={s.stampLogDate}>
                    {t("passport.tasted", { date: formatStampDate(stamp.date, locale) })}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <p className={s.journalEmpty}>{t("passport.empty")}</p>
        )}
      </section>

      <section className={s.journalSection}>
        <div className={s.journalSectionHead}>
          <h2 className={shared.blockTitle}>{t("favorites.title")}</h2>
          {favorites.length > SHOWN && (
            <button
              type="button"
              className={s.moreLink}
              aria-expanded={allFavorites}
              onClick={() => setAllFavorites((a) => !a)}
            >
              {allFavorites
                ? t("favorites.fewer")
                : t("favorites.all", { count: favorites.length })}
            </button>
          )}
        </div>
        {favorites.length > 0 ? (
          <Section>
            <div className={s.trioGrid}>
              {shownFavorites.map((r) => (
                <RecipeCard
                  key={r.id}
                  {...r}
                  tags={signedTags(r.tags)}
                  seed={r.id}
                  {...sketchOf(r.id)}
                  imageNote={r.sketch}
                  cooked={journal.cooked.some((c) => c.id === r.id)}
                  href={href({ screen: "recipe", id: r.id })}
                  {...favoriteOf(r.id)}
                />
              ))}
            </div>
          </Section>
        ) : (
          <p className={s.journalEmpty}>{t("favorites.empty")}</p>
        )}
      </section>

      {again.length > 0 && (
        <section className={s.journalSection}>
          <h2 className={shared.blockTitle}>{t("again.title")}</h2>
          <Section>
            <div className={s.trioGrid}>
              {again.map(({ recipe: r }) => (
                <RecipeCard
                  key={r.id}
                  {...r}
                  tags={signedTags(r.tags)}
                  seed={r.id}
                  {...sketchOf(r.id)}
                  imageNote={r.sketch}
                  href={href({ screen: "recipe", id: r.id })}
                  meta={
                    <span className={s.cookedTimes}>
                      {t("again.times", { count: journal.cookedTimes[r.id] ?? 1 })}
                    </span>
                  }
                  {...favoriteOf(r.id)}
                />
              ))}
            </div>
          </Section>
        </section>
      )}
    </main>
  );
}
