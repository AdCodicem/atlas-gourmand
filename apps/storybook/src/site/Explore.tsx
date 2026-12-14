import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, ExplorerBadge, Tag, WORLD_ZONES, zoneLabel } from "@atlas-gourmand/ui";
import { IconWorld } from "@tabler/icons-react";
import { Icon } from "../icons";
import { tagSign } from "@atlas-gourmand/site";
import shared from "@atlas-gourmand/site/page.module.css";
import { countryZone } from "@atlas-gourmand/site/content";
import { useContent } from "./content";
import type { ScreenId } from "./routes";
import s from "./site.module.css";

export function Explore({ go }: { go: (s: ScreenId) => void }) {
  const { t } = useTranslation("explore");
  const { countries, locale } = useContent();
  // The aisles' culinary zones, as the search splits the world — only those the passport holds.
  const zones = WORLD_ZONES.filter((z) => countries.some((c) => countryZone[c.countryCode] === z));
  const [sel, setSel] = useState("all");
  const list = countries.filter((c) => sel === "all" || countryZone[c.countryCode] === sel);
  return (
    <main className={shared.container}>
      <header className={s.pageHead}>
        <h1 className={s.h1Page}>{t("head.title")}</h1>
        <p className={s.lead}>{t("head.lead")}</p>
      </header>
      <div className={s.chipRow} role="group" aria-label={t("zones.label")}>
        <Tag
          icon={<Icon icon={IconWorld} />}
          selected={sel === "all"}
          onClick={() => setSel("all")}
        >
          {t("zones.all")}
        </Tag>
        {zones.map((z) => (
          <Tag key={z} icon={tagSign(`z:${z}`)} selected={sel === z} onClick={() => setSel(z)}>
            {zoneLabel(z, locale)}
          </Tag>
        ))}
      </div>
      <section className={s.passport} aria-labelledby="passport-title">
        <h2 id="passport-title" className={shared.srOnly}>
          {t("passport.title")}
        </h2>
        <div className={s.badgeGrid}>
          {list.map((c) => (
            <ExplorerBadge
              key={c.countryCode}
              {...c}
              seed={c.regionId ?? c.countryCode}
              explored={!!c.count}
            />
          ))}
        </div>
      </section>
      <div className={s.nextStop}>
        <span className={s.handLg}>{t("next.note")}</span>
        <Button variant="secondary" size="sm" onClick={() => go("search")}>
          {t("next.find")}
        </Button>
      </div>
    </main>
  );
}
