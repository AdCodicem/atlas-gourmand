import { useTranslation } from "react-i18next";
import type { Route } from "./+types/privacy";
import { head } from "../head";
import { rootData, titled, type PageHandle } from "../page";
import { langOfRequest, privacyCatalogs } from "../words.server";
import s from "../page.module.css";

/*
 * « Confidentialité », linked from the footer beside the legal notice (M06): what the device keeps
 * without an account, what an account keeps and where — Azure in the European Union, Scaleway for the
 * emails, Google when the reader links it —, for how long, and the reader's rights and how to use
 * them. The site has no terms of use: the sign-up's sentence names this page alone.
 */

const route = { screen: "privacy" } as const;

export const handle: PageHandle = { route };

/** The page's own words, in its language only: the `privacy` namespace joins the site's. */
export function loader({ request }: Route.LoaderArgs) {
  return { words: { privacy: privacyCatalogs[langOfRequest(request)] } };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  const { lang } = rootData(matches);
  const { title, lede } = loaderData.words.privacy;
  return head({ route, lang, title: titled(title), description: lede });
};

const DEVICE = ["display", "journal", "cooking"] as const;
const WHERE = ["azure", "scaleway", "cloudflare", "google"] as const;

export default function Privacy() {
  const { t } = useTranslation("privacy");
  return (
    <main id="contenu" className={s.page}>
      <h1 className={s.title}>{t("title")}</h1>
      <p className={s.lead}>{t("lede")}</p>
      <section className={s.section}>
        <h2 className={s.heading}>{t("none.title")}</h2>
        <p className={s.text}>{t("none.text")}</p>
      </section>
      <section className={s.section}>
        <h2 className={s.heading}>{t("device.title")}</h2>
        <p className={s.text}>{t("device.text")}</p>
        <ul className={s.list}>
          {DEVICE.map((k) => (
            <li key={k}>{t(`device.items.${k}`)}</li>
          ))}
        </ul>
        <p className={s.text}>{t("device.erase")}</p>
      </section>
      <section className={s.section}>
        <h2 className={s.heading}>{t("account.title")}</h2>
        <p className={s.text}>{t("account.text")}</p>
        <p className={s.text}>{t("account.session")}</p>
        <p className={s.text}>{t("account.copy")}</p>
      </section>
      <section className={s.section}>
        <h2 className={s.heading}>{t("where.title")}</h2>
        <ul className={s.list}>
          {WHERE.map((k) => (
            <li key={k}>{t(`where.items.${k}`)}</li>
          ))}
        </ul>
      </section>
      <section className={s.section}>
        <h2 className={s.heading}>{t("duration.title")}</h2>
        <p className={s.text}>{t("duration.text")}</p>
      </section>
      <section className={s.section}>
        <h2 className={s.heading}>{t("rights.title")}</h2>
        <p className={s.text}>{t("rights.text")}</p>
      </section>
    </main>
  );
}
