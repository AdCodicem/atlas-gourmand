import { useTranslation } from "react-i18next";
import { langOfPath } from "@atlas-gourmand/site/paths";
import type { Route } from "./+types/legal";
import { head } from "../head";
import { rootData, titled, type PageHandle } from "../page";
import { legalCatalogs } from "../words.server";
import s from "../page.module.css";

/*
 * « Mentions légales », linked from the footer. The publisher is a private individual who keeps
 * anonymity, as the LCEN allows a non-professional publisher: the page names the host alone —
 * the entity the Azure subscription is contracted with (Microsoft's for the European Economic
 * Area), checked when the page was written. Credits for pictures and map data arrive with the
 * milestones that publish them.
 */

const route = { screen: "legal" } as const;

export const handle: PageHandle = { route };

/** The page's own words, in its language only: the `legal` namespace joins the site's. */
export function loader({ request }: Route.LoaderArgs) {
  return { words: { legal: legalCatalogs[langOfPath(new URL(request.url).pathname)] } };
}

export const meta: Route.MetaFunction = ({ matches, loaderData }) => {
  const { lang } = rootData(matches);
  return head({ route, lang, title: titled(loaderData.words.legal.title) });
};

/** The host, as its contract names it: a name and an address are written the same in every language. */
const HOST = {
  name: "Microsoft Ireland Operations Limited",
  address: [
    "One Microsoft Place",
    "South County Business Park, Leopardstown",
    "Dublin 18, D18 P521",
  ],
  phone: "+353 1 706 3117",
};

export default function Legal() {
  const { t } = useTranslation("legal");
  return (
    <main id="contenu" className={s.page}>
      <h1 className={s.title}>{t("title")}</h1>
      <p className={s.lead}>{t("lede")}</p>
      <section className={s.section}>
        <h2 className={s.heading}>{t("publisher.title")}</h2>
        <p className={s.text}>{t("publisher.text")}</p>
      </section>
      <section className={s.section}>
        <h2 className={s.heading}>{t("host.title")}</h2>
        <p className={s.text}>{t("host.text")}</p>
        <address className={s.address}>
          {HOST.name}
          {[...HOST.address, t("host.country")].map((line) => (
            <span key={line}>
              <br />
              {line}
            </span>
          ))}
          <br />
          <a href={`tel:${HOST.phone.replaceAll(" ", "")}`}>
            {t("host.phone", { phone: HOST.phone })}
          </a>
        </address>
      </section>
      <section className={s.section}>
        <h2 className={s.heading}>{t("device.title")}</h2>
        <p className={s.text}>{t("device.text")}</p>
        <p className={s.text}>{t("device.display")}</p>
      </section>
    </main>
  );
}
