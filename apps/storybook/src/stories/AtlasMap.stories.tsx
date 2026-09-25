import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AtlasMap, Tag, type AtlasView } from "@atlas-gourmand/ui";
import { places } from "../site/data";

const meta: Meta<typeof AtlasMap> = {
  title: "Carte/AtlasMap",
  component: AtlasMap,
  parameters: {
    docs: {
      description: {
        component:
          "La mappemonde du carnet — la carte routière qu'on déplie sur la table pour retrouver d'où viennent les recettes. " +
          "Quatre niveaux, un cran par clic : **le monde entier › un continent › un pays › une région**. " +
          "Les recettes sont plantées à leurs coordonnées réelles ; chaque pays qui en porte au moins une prend SON encre parmi " +
          "les neuf du carnet, tirée de son code ISO — stable d'une session à l'autre, et la carte se lit comme un atlas colorié.\n\n" +
          "**Géographie** : frontières Natural Earth 1:50m (domaine public), projetées en Natural Earth I — méridiens courbes, " +
          "pôles resserrés, proportions justes : la projection des atlas de papier. Les tracés ne sont chargés que si l'application " +
          "importe `@atlas-gourmand/ui/world-map` (~185 Ko, opt-in comme `country-maps`) ; sans cet import la carte se réduit à son " +
          "quadrillage, mais les épingles restent à leur place — la projection ne dépend pas des tracés.\n\n" +
          "**Épingles** : une vraie punaise de bureau — tête bombée prenant la lumière en haut à gauche, aiguille, " +
          "ombre de contact au pied — plantée de travers d'un angle tiré de la recette (±8°, `angle` pour l'imposer) et pivotant " +
          "autour de sa pointe : c'est la main qui a poussé de biais, le lieu n'a pas bougé. Le nom se lit au bout d'un fil " +
          "pointillé — le pointillé « itinéraire » de la marque —, **écrit au marqueur** : c'est une annotation portée à la " +
          "main sur la carte, pas un libellé d'interface. Deux recettes trop proches à l'échelle courante ne font qu'une " +
          "épingle, comptée (`+2`) : un clic descend d'un cran et les sépare. Au dernier niveau le regroupement s'arrête, " +
          "et le clic appelle `onSelectPlace`. Chaque recette peut porter son encre parmi les neuf du carnet.\n\n" +
          "**Punaise photo** : une recette marquée (`photo`) est tenue par une pince à mémo qui pince sa vignette au-dessus " +
          "de l'épingle — photo et pince penchent du même angle, autour du même point. La vignette n'apparaît qu'aux niveaux où " +
          "l'épingle ne vaut que cette recette-là : au monde ou au continent, une épingle vaut un pays entier, une photo y " +
          "mentirait sur ce qu'un clic va ouvrir. `photo` prend l'URL de l'image, ou `true` pour le placeholder rayé du carnet.\n\n" +
          "**Repères** : méridiens et parallèles passent PAR-DESSUS les terres, en pointillé d'encre estompée, et se resserrent avec le zoom " +
          "(30° au monde, jusqu'au degré sur une région) ; les bords de la feuille portent les graduations — les méridiens en haut, " +
          "les parallèles à droite —, et une rose des vents est imprimée dans le coin bas-gauche, qui leur reste libre : " +
          "elle suit la largeur de la feuille, jamais le zoom : une grande carte porte une grande rose, " +
          "mais approcher un pays ne la fait pas grossir.\n\n" +
          "**Pilotage** : laissée à elle-même la carte navigue seule (`defaultView`) ; si l'écran veut tenir la barre, " +
          "il passe `view` et écoute `onViewChange` — le fil d'Ariane intégré fonctionne dans les deux cas, et se coupe avec `crumbs={false}`.\n\n" +
          "**Papier** : la carte est pliée en huit — trois plis verticaux, un horizontal, décalés par la graine, " +
          "chacun prenant la lumière d'un côté et l'ombre de l'autre — et légèrement chiffonnée entre ses plis : le relief " +
          '`feTurbulence` éclairé en rasant, comme celui de StoryCard. `wear="heavy"` creuse un peu les plis, appuie le ' +
          "froissage et ajoute les coins frottés d'une carte qui a vraiment voyagé — sans jamais quadriller la géographie. " +
          "Sur une feuille étroite, l'usure légère lâche les plis : ils sont tracés en pixels, leur trait ne rétrécit pas " +
          "avec la carte, et une vignette s'en trouverait barrée. Ce papier relève, comme les fixations et le froissage de " +
          "StoryCard, de la règle des objets collés : seule la matière photoréaliste d'un objet posé dans le carnet échappe à " +
          "« pas de dégradés, pas de transparence », jamais une surface d'UI — les punaises et la pince à mémo en relèvent " +
          "au titre des fixations. Toute l'usure du papier s'efface sous `prefers-contrast: more`.\n\n" +
          "**Responsive** : la carte suit son *conteneur*, pas la fenêtre. Large elle s'allonge (1.95), " +
          "moyenne elle passe en 16/9, étroite elle devient un 4/3 et laisse tomber les étiquettes pour ne garder que les épingles.\n\n" +
          "**Voix** : les noms de plats gardent leur langue et leurs diacritiques sur les étiquettes ; " +
          "les libellés de niveau sont en casse normale (« Amériques », « Viêt Nam »), jamais en capitales — " +
          "les capitales restent aux tampons.",
      },
    },
  },
  args: { places },
};
export default meta;
type Story = StoryObj<typeof AtlasMap>;

export const Monde: Story = {
  name: "Le monde entier",
  args: { seed: "monde" },
};

export const Continent: Story = {
  args: { defaultView: { level: "continent", continent: "asia" }, seed: "asie" },
};

export const Pays: Story = {
  args: {
    defaultView: { level: "country", continent: "asia", country: "Việt Nam" },
    seed: "viet nam",
  },
};

export const Region: Story = {
  name: "Région",
  args: {
    defaultView: { level: "region", continent: "asia", country: "Việt Nam", region: "Hanoï" },
    seed: "hanoi",
  },
};

export const Punaises: Story = {
  name: "Punaises photo",
  parameters: {
    docs: {
      description: {
        story:
          "Les recettes marquées d'un `photo` sont tenues par une pince à mémo. On les voit ici au niveau du pays, " +
          "où chaque épingle ne vaut qu'une région : celle de Puebla porte sa vignette, les autres restent des punaises nues.",
      },
    },
  },
  args: {
    defaultView: { level: "country", continent: "americas", country: "Mexique" },
    seed: "mexique",
  },
};

export const UsureMarquee: Story = {
  name: "Usure marquée",
  args: { wear: "heavy", seed: "terrain" },
};

export const SansUsure: Story = {
  name: "Papier neuf",
  args: { wear: false, seed: "neuve" },
};

export const Etroite: Story = {
  name: "Dans une colonne étroite",
  parameters: {
    docs: {
      description: {
        story:
          "Même composant, conteneur de 320px : le format bascule en 4/3 et les étiquettes s'effacent — " +
          "la carte réagit à sa colonne, pas à la fenêtre.",
      },
    },
  },
  render: (args) => (
    <div style={{ width: 320 }}>
      <AtlasMap {...args} />
    </div>
  ),
};

export const Pilotee: Story = {
  name: "Pilotée par l'écran",
  parameters: {
    docs: {
      description: {
        story:
          "Mode contrôlé : l'écran détient la vue et la carte n'en décide plus rien. " +
          "Les raccourcis ci-dessous et le fil d'Ariane écrivent tous dans le même état.",
      },
    },
  },
  render: (args) => {
    const [view, setView] = useState<AtlasView>({ level: "world" });
    const [picked, setPicked] = useState<string>();
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {(
            [
              ["Monde", { level: "world" }],
              ["Amériques", { level: "continent", continent: "americas" }],
              ["Japon", { level: "country", continent: "asia", country: "Japon" }],
              ["Italie", { level: "country", continent: "europe", country: "Italie" }],
            ] as Array<[string, AtlasView]>
          ).map(([label, v]) => (
            <Tag
              key={label}
              selected={
                view.level === v.level &&
                (view.country ?? view.continent) === (v.country ?? v.continent)
              }
              onClick={() => setView(v)}
            >
              {label}
            </Tag>
          ))}
        </div>
        <AtlasMap
          {...args}
          view={view}
          onViewChange={setView}
          selected={picked}
          onSelectPlace={(p) => setPicked(p.id)}
        />
        <p style={{ font: "var(--text-body-sm) var(--font-body)", color: "var(--text-muted)" }}>
          {picked
            ? `Recette choisie : ${places.find((p) => p.id === picked)?.label}`
            : "Descends jusqu'à une région, puis choisis une épingle."}
        </p>
      </div>
    );
  },
};
