import { useState } from "react";
import { Button, ExplorerBadge, Tag, WORLD_ZONES, ZONE_LABELS } from "@atlas-gourmand/ui";
import { IconWorld } from "@tabler/icons-react";
import { Icon } from "../icons";
import { countries, countryZone } from "./data";
import { tagSign } from "./facetIcons";
import type { ScreenId } from "./Header";
import s from "./site.module.css";

export function Explore({ go }: { go: (s: ScreenId) => void }) {
  // The aisles' culinary zones, as the search splits the world — only those the passport holds.
  const zones = WORLD_ZONES.filter((z) => countries.some((c) => countryZone[c.countryCode] === z));
  const [sel, setSel] = useState("all");
  const list = countries.filter((c) => sel === "all" || countryZone[c.countryCode] === sel);
  return (
    <main className={s.container}>
      <header className={s.pageHead}>
        <h1 className={s.h1Page}>Ton carnet de tampons</h1>
        <p className={s.lead}>
          Chaque pays goûté laisse un tampon dans ton passeport. Les pages blanches n'attendent que
          toi.
        </p>
      </header>
      <div className={s.chipRow} role="group" aria-label="Filtrer par zone">
        <Tag
          icon={<Icon icon={IconWorld} />}
          selected={sel === "all"}
          onClick={() => setSel("all")}
        >
          Tous
        </Tag>
        {zones.map((z) => (
          <Tag key={z} icon={tagSign(`z:${z}`)} selected={sel === z} onClick={() => setSel(z)}>
            {ZONE_LABELS[z]}
          </Tag>
        ))}
      </div>
      <section className={s.passport} aria-labelledby="passport-title">
        <h2 id="passport-title" className={s.srOnly}>
          Les tampons
        </h2>
        <div className={s.badgeGrid}>
          {list.map((c) => (
            <ExplorerBadge key={c.countryCode} {...c} explored={!!c.count} />
          ))}
        </div>
      </section>
      <div className={s.nextStop}>
        <span className={s.handLg}>
          prochaine escale conseillée : le Pérou — le ceviche n'attend pas !
        </span>
        <Button variant="secondary" size="sm" onClick={() => go("search")}>
          Trouver une recette péruvienne
        </Button>
      </div>
    </main>
  );
}
