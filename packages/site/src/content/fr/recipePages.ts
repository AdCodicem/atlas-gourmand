import type { AlternativeText, RecipePageTexts } from "../recipePageTexts";

/*
 * The recipe pages in French — the journal's own words. Keyed as the structure is
 * (`recipePageStructures`): groups and steps by id, lines and alternatives by ref, utensils and
 * cuts by key. A declination says only what it rewrites, keyed by what its changes bring.
 */

const phoTip = "Ajoute l'anis étoilé en fin de cuisson, jamais avant — il devient amer.";
const chickenTip =
  "Ne laisse jamais bouillir le poulet : à gros bouillons, sa chair se défait et le bouillon se trouble.";
const vegetableTip =
  "Le bouillon de légumes ne gagne rien à cuire plus d'une heure : passé ce temps, le radis le rend amer.";

/** The soy sauce offered to a reader who eats no fish — `from` the words the steps cite the nuoc-mâm with. */
const soyForFish = (from: string, to: string): AlternativeText => ({
  label: "Sans poisson",
  comment: "plus sucrée, sale un peu plus",
  rewrites: [{ from, to }],
});

const dippingBowls = {
  name: "Coupelles, une par convive",
  fallback: "Si tu n'en as pas, une soucoupe fait l'affaire.",
};

export const recipePages = {
  /* ===== Phở bò — the mother ================================================ */
  "pho-bo": {
    short: "au bœuf",
    family: { name: "phở" },
    lead: "La soupe qui réveille Hanoï — bouillon clair mijoté toute la nuit, bœuf saisi par le bouillon brûlant.",
    difficulty: "difficulté : ça se mérite, mais ça se fait !",
    place: { label: "Hanoï", note: "rue Bát Đàn, le bouillon fume depuis 4 h du matin" },
    story: {
      text: "J'ai goûté ce phở un matin de brume, rue Bát Đàn. La patronne servait depuis 4 h du matin, le bouillon fumait plus que le trottoir — et personne ne parlait : on écoutait la soupe. Sa version se transmet de mère en fille depuis trois générations.",
      place: "Hà Nội, mars 2026",
    },
    sketch: {
      caption: "premier bol, avant même d'avoir posé le sac",
      imageNote: "bol de phở, baguettes, herbes",
    },
    postcard: {
      alt: "La tour de la Tortue sur son îlot herbeux, au milieu du lac Hoàn Kiếm noyé de brume au petit matin ; son reflet dans l'eau immobile, les arbres et les vieux immeubles de la rive estompés, une branche de saule au premier plan",
      caption: "la brume de mon premier matin",
      printed: "HÀ NỘI — Le lac Hoàn Kiếm",
    },
    cuts: { beef: { what: "le bœuf" }, scallion: { what: "la ciboule" } },
    ingredients: {
      broth: {
        title: "Pour le bouillon",
        note: "À lancer la veille — il ne doit jamais bouillir, seulement frémir.",
        items: {
          onion: { prep: "à griller à sec" },
          ginger: { prep: "coupé en deux" },
          "black-cardamom": {
            prep: "écrasée",
            comment: "le fumé du bouillon de Hanoï",
            alternatives: {
              "green-cardamom": {
                prep: "écrasées",
                comment: "le fumé en moins, plus floral",
                rewrites: [{ from: "la cardamome noire", to: "la cardamome verte" }],
              },
            },
          },
          "fish-sauce": {
            comment: "le sel profond du bouillon",
            alternatives: { "soy-sauce": soyForFish("au nuoc-mâm", "à la sauce soja claire") },
          },
        },
      },
      bowls: {
        title: "Pour les bols",
        items: {
          "beef-shank": { prep: "à trancher fin" },
          egg: { prep: "pour le bò tái" },
          scallion: { prep: "émincées" },
        },
      },
      garnishes: {
        title: "Pour le service",
        note: "Tout arrive cru sur la table, chacun compose son bol.",
        items: {
          "thai-basil": {
            comment: "anisé, le parfum du Nord",
            alternatives: { mint: { comment: "plus fraîche, moins anisée" } },
          },
          lime: { prep: "en quartiers" },
          "birds-eye-chili": {
            comment: "le piquant de Hanoï",
            alternatives: {
              chili: {
                name: "piment rouge long",
                prep: "épépiné",
                label: "Plus doux",
                comment: "juste une chaleur",
              },
              "cayenne-pepper": { label: "Plus fort", comment: "une chaleur qui dure" },
            },
          },
        },
      },
      "hot-sauce": {
        title: "Pour la sauce piquante",
        note: "Les puristes de Hanoï s'en passent — c'est une habitude du Sud.",
      },
    },
    steps: {
      broth: {
        title: "Le bouillon",
        body: "Fais [[dry-toast|griller à sec]] oignons et gingembre coupés en deux, jusqu'à ce qu'ils noircissent légèrement. Ajoute-les à l'eau avec les os, [[star-anise|l'anis étoilé]], [[cinnamon-stick|la cannelle]] et [[black-cardamom|la cardamome noire]]. Trois heures de [[simmer|frémissement]], pas une ébullition.",
        cook: { timer: { label: "3 h" }, tip: phoTip },
      },
      skim: {
        title: "L'écume",
        body: "[[skim|Écume]] régulièrement : un bouillon de phở se juge à sa clarté. Sale [[fish-sauce|au nuoc-mâm]] en fin de cuisson seulement.",
      },
      noodles: {
        title: "Les nouilles",
        body: "Trente secondes dans l'eau bouillante pour [[blanch|blanchir]] les bánh phở, pas plus, une portion à la fois dans le [[noodle-basket|vợt trụng]]. Égoutte et répartis dans les bols chauds.",
        cook: { timer: { label: "30 s" } },
      },
      assembly: {
        title: "Le dressage",
        body: "Tranches de bœuf cru [[slice-against-grain|taillées contre le fil]], posées sur les nouilles — le bouillon brûlant les saisit. [[scallion|Ciboule]] [[slice-thin|émincée]], [[cilantro|coriandre]], citron vert{{garlic-vinegar|, un filet de [[garlic-vinegar|dấm tỏi]] si tu en as}}, et sers sans attendre.",
      },
      "hot-sauce": {
        title: "La sauce piquante",
        body: "Mélange la sauce hoisin et la sriracha, une coupelle par convive : chacun y trempe sa viande.",
      },
    },
    tip: phoTip,
    equipment: {
      stockpot: {
        name: "Grande marmite, 8 l environ",
        fallback:
          "Si tu n'en as pas, prends ta plus grande cocotte et rajoute de l'eau chaude en cours de cuisson.",
      },
      "cast-iron-pan": {
        name: "Poêle en fonte, pour griller oignons et gingembre",
        fallback:
          "Si tu n'en as pas, passe-les directement sur la flamme du gaz, ou sous le gril du four.",
      },
      "fine-strainer": {
        name: "Passoire fine",
        fallback: "Si tu n'en as pas, tapisse une passoire ordinaire d'un linge propre.",
      },
      "noodle-basket": {
        name: "Vợt trụng, le panier à nouilles",
        fallback: "Si tu n'en as pas, une petite passoire à manche fait l'affaire.",
      },
      "dipping-bowls": dippingBowls,
    },
  },

  /* ===== Phở gà — near: the same bowl, another broth ======================== */
  "pho-ga": {
    short: "au poulet",
    lead: "Le phở des matins sans bœuf — un poulet fermier, un bouillon clair où le gingembre parle plus fort.",
    difficulty: "difficulté : plus court que le bò, et pas moins bon",
    place: { label: "Hanoï", note: "rue Lý Quốc Sư, la marmite sent le gingembre" },
    story: {
      text: "Rue Lý Quốc Sư, la même aube que rue Bát Đàn, une autre marmite : celle-là sent le gingembre. On y vient les jours où le bœuf a manqué au marché, on y revient pour les feuilles de combava ciselées qui tombent sur le bol au dernier moment.",
      place: "Hà Nội, mars 2026",
    },
    sketch: {
      caption: "deux rues plus loin, le phở gà",
      imageNote: "bol de phở gà, feuilles de combava",
    },
    ingredients: {
      broth: {
        note: "Une heure et demie de frémissement suffit — le poulet tient moins longtemps que le bœuf.",
        items: { chicken: { name: "poulet fermier", prep: "entier, poché puis effiloché" } },
      },
      garnishes: { items: { "makrut-lime-leaf": { prep: "ciselées très fin" } } },
    },
    steps: {
      broth: {
        body: "Fais [[dry-toast|griller à sec]] oignons et gingembre coupés en deux. Mets le poulet entier et les carcasses dans l'eau froide, ajoute-les avec [[star-anise|l'anis étoilé]] et [[cinnamon-stick|la cannelle]]. Une heure et demie de [[simmer|frémissement]] : le poulet doit rester entier.",
        cook: { timer: { label: "1 h 30" }, tip: chickenTip },
      },
      chicken: {
        title: "Le poulet",
        body: "Sors le poulet, laisse-le tiédir, puis effiloche la chair à la main. La peau et les os retournent dans la marmite : ils n'ont pas fini leur travail.",
      },
      assembly: {
        body: "Le poulet effiloché sur les nouilles, la [[scallion|ciboule]] [[slice-thin|émincée]], la [[cilantro|coriandre]], les feuilles de combava, le citron vert{{garlic-vinegar|, un filet de [[garlic-vinegar|dấm tỏi]] si tu en as}}, et sers sans attendre.",
      },
    },
    tip: chickenTip,
    changes: [
      "Un poulet fermier au lieu des os à moelle et du gîte de bœuf",
      "Une heure et demie de bouillon au lieu de trois",
      "Plus de gingembre, pas de cardamome noire",
      "Des feuilles de combava ciselées au service",
    ],
  },

  /* ===== Phở chay — far: another broth, another town, another story ========= */
  "pho-chay": {
    short: "végétarien",
    lead: "Le phở des pagodes : un bouillon de champignons et de radis blanc, du tofu doré, et pas une goutte de nuoc-mâm.",
    difficulty: "difficulté : tranquille, comme la cour d'une pagode",
    place: { label: "Huế", note: "pagode Từ Hiếu, le bouillon des moines" },
    story: {
      text: "À la pagode Từ Hiếu, on m'a servi un phở sans une once de viande, et j'ai cherché le bœuf pendant trois cuillerées avant de comprendre que le champignon faisait tout le travail. La nonne qui tenait la marmite m'a donné son secret en riant : une pomme, coupée en deux, qui sucre le bouillon sans qu'on la devine.",
      place: "Huế, avril 2026",
    },
    sketch: {
      caption: "chez les moines, la soupe se mange en silence",
      imageNote: "bol de phở chay, tofu doré",
    },
    ingredients: {
      broth: {
        title: "Pour le bouillon",
        note: "Une heure suffit : au-delà, le radis rend le bouillon amer.",
        items: {
          daikon: { prep: "en gros tronçons" },
          shiitake: { prep: "séchés, réhydratés" },
          apple: { prep: "coupée en deux" },
          onion: { prep: "à griller à sec" },
          ginger: { prep: "coupé en deux" },
          "soy-sauce": { comment: "le sel du bouillon" },
        },
      },
      bowls: { items: { tofu: { note: "ferme", prep: "en tranches, doré à la poêle" } } },
    },
    steps: {
      broth: {
        title: "Le bouillon",
        body: "Fais [[dry-toast|griller à sec]] oignons et gingembre. Mets-les dans l'eau froide avec le radis, les carottes, les shiitakés et leur eau de trempage, la pomme, [[star-anise|l'anis étoilé]] et [[cinnamon-stick|la cannelle]]. Une heure de [[simmer|frémissement]], pas plus.",
        cook: { timer: { label: "1 h" }, tip: vegetableTip },
      },
      skim: {
        body: "[[skim|Écume]] les premières minutes, puis filtre. Sale à la sauce soja en fin de cuisson, goûte, resale s'il le faut.",
      },
      tofu: {
        title: "Le tofu",
        body: "Éponge le tofu, coupe-le en tranches d'un demi-centimètre et dore-le à la poêle, deux minutes par face, dans un filet d'huile.",
      },
      assembly: {
        body: "Le tofu doré sur les nouilles, la [[scallion|ciboule]] [[slice-thin|émincée]], la [[cilantro|coriandre]], le citron vert{{garlic-vinegar|, un filet de [[garlic-vinegar|dấm tỏi]] si tu en as}}, et le bouillon brûlant par-dessus.",
      },
    },
    tip: vegetableTip,
    changes: [
      "Un bouillon de shiitakés, de radis blanc et de pomme au lieu des os",
      "Du tofu doré au lieu du bœuf",
      "La sauce soja au lieu du nuoc-mâm",
      "Un autre lieu : une pagode de Huế",
    ],
  },

  /* ===== Phở cuốn — very far: no broth at all, the same noodle ============== */
  "pho-cuon": {
    short: "en rouleaux",
    lead: "Le phở qui a perdu son bouillon : la nouille en grande feuille, roulée sur du bœuf sauté à l'ail, trempée dans une sauce aigre-douce.",
    difficulty: "difficulté : se roule à table, en bavardant",
    place: { label: "Ngũ Xã", note: "île de Ngũ Xã, sur le lac Trúc Bạch" },
    story: {
      text: "Sur l'île de Ngũ Xã, les cuisinières ont un jour manqué de bouillon et roulé la nouille autour du bœuf. On le raconte comme ça, en tout cas. Ce soir-là, au bord du lac Trúc Bạch, on en a roulé une quarantaine à quatre, et personne n'a regretté la soupe.",
      place: "Hà Nội, mars 2026",
    },
    sketch: {
      caption: "les rouleaux de Ngũ Xã",
      imageNote: "rouleaux de phở cuốn, sauce à tremper",
    },
    ingredients: {
      rolls: {
        title: "Pour les rouleaux",
        items: {
          "rice-noodle-sheet": { note: "fraîches" },
          beef: { prep: "en fines lanières" },
          garlic: { prep: "haché" },
          "fish-sauce": {
            comment: "pour mariner le bœuf",
            alternatives: { "soy-sauce": soyForFish("le nuoc-mâm", "la sauce soja") },
          },
          lettuce: { prep: "en feuilles" },
          mint: { alternatives: { "thai-basil": { comment: "plus anisé" } } },
        },
      },
      "dipping-sauce": {
        title: "Pour la sauce à tremper",
        note: "Elle se fait en premier : le sucre a besoin de temps pour fondre.",
        items: {
          "fish-sauce": {
            comment: "la base de la sauce",
            alternatives: { "soy-sauce": soyForFish("le nuoc-mâm", "la sauce soja") },
          },
          lime: { prep: "pressé" },
          garlic: { prep: "pilé" },
          "birds-eye-chili": {
            prep: "émincé",
            alternatives: { "birds-eye-chili": { label: "Plus fort", comment: "à pleurer" } },
          },
        },
      },
    },
    steps: {
      sauce: {
        title: "La sauce",
        body: "Fais fondre le sucre dans l'eau tiède, ajoute [[dipping-sauce:fish-sauce|le nuoc-mâm]], le jus de citron vert, l'ail pilé{{birds-eye-chili| et le piment}}. Goûte : ni trop salée, ni trop sucrée.",
      },
      beef: {
        title: "Le bœuf",
        body: "Mélange le bœuf avec l'ail haché et [[rolls:fish-sauce|le nuoc-mâm]], laisse mariner dix minutes, puis saisis-le à feu vif dans l'huile, deux minutes à peine : il doit rester rosé.",
        cook: { timer: { label: "10 min" } },
      },
      roll: {
        title: "Les rouleaux",
        body: "Déplie une feuille de nouille, pose une feuille de laitue, quelques brins d'herbes et une cuillerée de bœuf, puis roule serré, sans replier les côtés.",
      },
      serve: {
        title: "À table",
        body: "Dresse les rouleaux côte à côte, la sauce dans des coupelles : chacun y trempe le sien, et on recommence.",
      },
    },
    tip: "Les feuilles se déchirent froides : passe-les dix secondes à la vapeur avant de rouler.",
    equipment: {
      wok: {
        name: "Poêle ou wok",
        fallback: "Si tu n'en as pas, la plus grande poêle de la cuisine.",
      },
      "dipping-bowls": dippingBowls,
    },
    changes: [
      "Pas de bouillon : la nouille reste en feuille, roulée",
      "Du bœuf sauté à l'ail au lieu du bœuf cru",
      "Une sauce à tremper au nuoc-mâm",
      "Un autre lieu : l'île de Ngũ Xã, sur le lac Trúc Bạch",
    ],
  },
  /* ===== Som tam ============================================================ */
  "som-tam": {
    short: "tam thai",
    lead: "Une salade qu'on pile plus qu'on ne la mélange : papaye verte, piment, citron vert, sucre de palme et nuoc-mâm, dans un mortier de terre.",
    difficulty: "difficulté : facile, si tu as un mortier",
    place: {
      label: "Khon Kaen",
      note: "le soir, au marché de nuit, les étals de som tam s'alignent, chacun son mortier",
    },
    story: {
      text: "Au marché de nuit de Khon Kaen, la vendeuse ne m'a pas demandé si je voulais du piment, mais combien : elle levait les doigts, un, deux, cinq. J'ai répondu deux, elle en a mis quatre. « Tam thai ou tam lao ? » — la version de Bangkok, sucrée, aux cacahuètes, ou celle d'ici, au poisson fermenté. J'ai pris la première, par prudence ; le pilon frappait déjà le krok, pok pok, au rythme de la file d'attente.",
      place: "Khon Kaen, novembre 2024",
    },
    sketch: {
      caption: "tam thai, deux piments demandés, quatre servis",
      imageNote: "assiette de som tam, krok et pilon, piments",
    },
    cuts: { papaya: { what: "la papaye" } },
    ingredients: {
      base: {
        title: "Au fond du mortier",
        items: {
          "birds-eye-chili": {
            comment: "le feu de l'Isan",
            alternatives: {
              chili: {
                name: "piment rouge long",
                prep: "épépiné",
                label: "Plus doux",
                comment: "du parfum sans le feu",
                rewrites: [{ from: "le piment", to: "le piment rouge long" }],
              },
            },
          },
          peanut: { note: "grillées, non salées" },
          "palm-sugar": {
            prep: "râpé",
            comment: "un sucre qui sent le caramel",
            alternatives: {
              "brown-sugar": {
                comment: "moins caramel",
                rewrites: [{ from: "le sucre de palme", to: "le sucre roux" }],
              },
            },
          },
        },
      },
      bruise: {
        title: "Ce qu'on meurtrit",
        items: {
          "yardlong-bean": {
            prep: "en tronçons de 3 cm",
            comment: "le croquant qui résiste au pilon",
            alternatives: {
              "green-bean": {
                prep: "en tronçons",
                comment: "un peu plus tendres",
                rewrites: [{ from: "les haricots", to: "les haricots verts" }],
              },
            },
          },
          tomato: { prep: "en quartiers" },
        },
      },
      dressing: {
        title: "L'assaisonnement",
        items: {
          lime: { note: "bien juteux", prep: "à presser, les écorces dans le mortier" },
          "fish-sauce": {
            comment: "le sel de la salade",
            alternatives: { "soy-sauce": soyForFish("le nuoc-mâm", "la sauce soja claire") },
          },
        },
      },
      papaya: {
        title: "La papaye",
        note: "Ferme et bien verte : une papaye qui jaunit ne croque plus.",
        items: {
          "green-papaya": {
            note: "bien ferme",
            prep: "en julienne grossière",
            comment: "croquante, presque sans goût : elle boit la sauce",
            alternatives: {
              carrot: {
                prep: "en julienne",
                comment: "plus sucrées, moins croquantes",
                rewrites: [
                  { from: "La papaye verte : pèle-la, épépine-la", to: "Les carottes : pèle-les" },
                  { from: "la papaye", to: "les carottes" },
                ],
              },
            },
          },
        },
      },
    },
    steps: {
      papaya: {
        title: "La papaye",
        body: "[[green-papaya|La papaye verte : pèle-la, épépine-la]], puis taille en [[julienne|julienne]] grossière, en longs bâtonnets d'à peine 2 mm. Garde au frais dans l'eau froide, tout n'en sera que plus croquant, et égoutte au moment de piler.",
      },
      base: {
        title: "L'ail et le piment",
        body: "Dans le [[krok|krok]], [[pound|pile]] l'ail et [[birds-eye-chili|le piment]] jusqu'à une pâte grossière.",
      },
      crunch: {
        title: "Le sucre et le croquant",
        body: "Ajoute [[palm-sugar|le sucre de palme]]{{dried-shrimp|, les crevettes séchées}}{{peanut|, les cacahuètes}} et pile encore quelques coups : le sucre fond, le reste se brise à peine.",
      },
      bruise: {
        title: "Meurtrir",
        body: "Ajoute [[yardlong-bean|les haricots]] et la tomate, écrase-les juste assez pour qu'ils rendent leur jus.",
      },
      dressing: {
        title: "L'assaisonnement",
        body: "Presse le citron vert au-dessus du mortier, jette les écorces dedans, verse [[fish-sauce|le nuoc-mâm]]. Goûte au bout de la cuillère : acide, salé, sucré, piquant, aucun ne doit dominer.",
      },
      toss: {
        title: "La papaye au pilon",
        body: "Verse [[green-papaya|la papaye]]. Frappe d'une main, retourne de l'autre à la cuillère, une minute à peine : tout doit s'imbiber sans ramollir. Sers aussitôt, le jus au fond de l'assiette.",
        cook: { timer: { label: "1 min" } },
      },
    },
    tip: "On ne broie pas la papaye, on la meurtrit. Le pilon tape, la cuillère retourne, au même rythme — c'est ce bruit-là, « pok pok », qui a donné son surnom à la salade.",
    equipment: {
      krok: {
        name: "Krok, le mortier de terre et son pilon",
        fallback: "Si tu n'en as pas, un saladier solide et un rouleau à pâtisserie.",
      },
      shredder: {
        name: "Couteau d'office ou râpe à julienne",
        fallback: "Si tu n'en as pas, une râpe à gros trous, en longs passages.",
      },
      spoon: {
        name: "Une grande cuillère, pour retourner",
        fallback: "Si tu n'en as pas, une spatule fait l'affaire.",
      },
    },
  },
  /* ===== Pão de queijo ====================================================== */
  "pao-de-queijo": {
    short: "petits pains au fromage",
    family: { name: "pão de queijo" },
    lead: "Des petits pains au fromage, croustillants dehors et élastiques dedans : de la fécule de manioc échaudée au lait bouillant, sans un gramme de farine de blé.",
    difficulty: "difficulté : facile, si tu acceptes d'avoir les mains qui collent",
    place: {
      label: "Mercado Central, Belo Horizonte",
      note: "le marché couvert du centre : des allées de fromages de Minas, de cachaças et de doce de leite, et des comptoirs où l'on prend son café debout",
    },
    story: {
      text: "Au Mercado Central de Belo Horizonte, les étals de fromages ouvrent avant les autres. À sept heures, une vendeuse m'a coupé un coin de meia-cura de la Serra da Canastra, puis m'a montré du menton le comptoir d'en face, où les pães de queijo sortent du four avec un cafezinho. La croûte craque, le cœur file : c'est le polvilho azedo, m'a-t-elle dit, la fécule qu'on laisse aigrir puis sécher au soleil. Sur la recette de sa mère, elle n'a rien voulu ajouter.",
      place: "Belo Horizonte, juillet 2025",
    },
    sketch: {
      caption: "pães de queijo, au Mercado Central",
      imageNote: "panier de petits pains dorés, cafezinho",
    },
    postcard: {
      alt: "L'allée d'un marché couvert en béton sous un long toit métallique en arc, éclairé par de hautes fenêtres : de part et d'autre, des boutiques aux rideaux de fer à demi levés, des fromages ronds empilés sur les comptoirs et les étagères, des saucissons pendus, des bouteilles et des bocaux ; plus loin, des marchands balaient et dressent leurs étals sur le carrelage de tomettes hexagonales",
      caption: "les fromageries ouvrent avant les autres",
      printed: "BELO HORIZONTE — Le Mercado Central",
    },
    ingredients: {
      scald: {
        title: "L'échaudage",
        items: {
          "tapioca-starch": {
            note: "la farine de tapioca des épiceries asiatiques",
            comment: "une mie moelleuse, et facile à trouver",
            alternatives: {
              "sour-cassava-starch": {
                note: "en épicerie brésilienne",
                comment:
                  "l'idéal, celle de Minas : fermentée, elle donne plus de croûte, une mie qui file et une pointe d'acidité",
                rewrites: [{ from: "la fécule de manioc", to: "le polvilho azedo" }],
              },
            },
          },
        },
      },
      dough: {
        title: "La pâte",
        items: {
          comte: {
            prep: "râpé",
            comment: "il fond sans graisser",
            alternatives: {
              "minas-cheese": {
                prep: "râpé gros",
                note: "en épicerie brésilienne",
                comment: "le fromage mi-affiné de Minas",
                rewrites: [{ from: "le comté", to: "le queijo meia-cura" }],
              },
            },
          },
          parmesan: { prep: "fraîchement râpé" },
        },
      },
    },
    steps: {
      scald: {
        title: "Échauder la fécule",
        body: "Mélange [[tapioca-starch|la fécule de manioc]] et le sel dans une grande terrine. Porte à ébullition le lait, l'eau et l'huile, puis [[scald-starch|verse-les d'un coup sur la fécule]]. Mélange vigoureusement à la cuillère en bois, jusqu'à ce que toute la fécule soit mouillée : la pâte est grumeleuse, translucide par endroits.",
      },
      cheese: {
        title: "Le fromage",
        body: "Laisse tiédir la pâte une dizaine de minutes : chaude, elle cuirait les œufs et ferait fondre le fromage. Ajoute [[comte|le comté]] et le parmesan râpés, et mélange bien.",
        cook: { timer: { label: "10 min" } },
      },
      eggs: {
        title: "Les œufs, un à un",
        body: "Ajoute les œufs un à un, en pétrissant à la main entre chaque : c'est plus facile qu'à la cuillère, et plus facile encore au robot, feuille à vitesse lente. La pâte est collante, c'est normal. Si elle casse au lieu de coller, ajoute un œuf de plus.",
      },
      shape: {
        title: "Les boulettes",
        body: "Préchauffe le four à [[oven:180]]. Si la pâte colle trop pour être roulée, mets-la une demi-heure au frais. Les mains huilées, roule des boulettes grosses comme une noix et pose-les sur une plaque couverte de papier cuisson, à 2 cm l'une de l'autre : elles gonflent.",
      },
      bake: {
        title: "Au four",
        body: "Enfourne 15 à 20 min : les pães de queijo doivent être bien ronds et à peine dorés. Mange-les dans les 5 minutes, sans te brûler.",
        cook: { timer: { label: "18 min" } },
      },
    },
    tip: "Avant d'enfourner, laisse les boulettes sécher un peu à l'air — ou une nuit au frais, la plaque couverte d'un torchon : leur surface croûte, et une croûte plus épaisse se forme à la cuisson.",
    equipment: {
      saucepan: { name: "Une casserole" },
      "mixing-bowl": { name: "Une grande terrine" },
      "wooden-spoon": { name: "Une cuillère en bois" },
      grater: {
        name: "Une râpe",
        fallback: "Si tu n'en as pas, du fromage déjà râpé, le plus sec possible.",
      },
      "baking-sheet": {
        name: "Une plaque de four",
        fallback: "Si tu n'en as pas, la lèchefrite, couverte de papier cuisson.",
      },
    },
  },
  /* ===== Pão de queijo recheado ============================================= */
  "pao-de-queijo-recheado": {
    short: "fourré",
    lead: "Le pão de queijo des padarias, gros comme une balle de golf, avec un cœur de fromage frais qui coule à la première bouchée.",
    difficulty: "difficulté : un peu de patience pour bien refermer chaque boule",
    place: {
      label: "Savassi, Belo Horizonte",
      note: "le quartier des padarias, à une demi-heure à pied du Mercado Central",
    },
    story: {
      text: "À la Savassi, la padaria du coin sort ses pães de queijo recheados à dix heures, pour la pause des bureaux. Le boulanger glisse le requeijão à la poche, d'un geste qui ne rate jamais, puis referme la pâte entre deux doigts. À Paris, sans requeijão, j'ai pris un cream cheese à la ciboulette : ce n'est pas la même chose, mais le cœur coule pareil.",
      place: "Belo Horizonte, juillet 2025",
    },
    sketch: {
      caption: "le cœur qui coule, à la Savassi",
      imageNote: "pão de queijo ouvert, cœur fondant",
    },
    ingredients: {
      filling: {
        title: "La garniture",
        note: "Bien froide, elle se glisse dans la pâte sans s'étaler.",
        items: {
          "cream-cheese": {
            note: "nature, bien ferme",
            alternatives: {
              requeijao: {
                comment: "l'idéal : celui des padarias, plus doux et plus fondant",
                rewrites: [{ from: "le cream cheese", to: "le requeijão" }],
              },
            },
          },
          chives: { prep: "ciselée" },
        },
      },
    },
    steps: {
      filling: {
        title: "La garniture",
        body: "Mélange [[cream-cheese|le cream cheese]] {{chives|avec la ciboulette ciselée}}, puis mets-le 30 minutes au congélateur : froid et ferme, il se glisse dans la pâte sans s'étaler et ne fuit pas au four.",
        cook: { timer: { label: "30 min" } },
      },
      shape: {
        title: "Les boules fourrées",
        body: "Préchauffe le four à [[oven:180]]. Si la pâte colle trop, mets-la une demi-heure au frais. Les mains huilées, prends un morceau de pâte gros comme une balle de golf et aplatis-le dans ta paume en coupelle. Pose au centre une cuillerée à café de garniture bien froide, referme en pinçant la pâte tout autour, sans laisser de trou, puis roule la boule pour la lisser. Pose-les sur une plaque couverte de papier cuisson, à 3 cm l'une de l'autre.",
      },
      bake: {
        body: "Enfourne 25 min environ, jusqu'à ce qu'ils soient bien dorés. Laisse-les reposer 5 minutes avant de mordre dedans : la garniture est brûlante.",
        cook: { timer: { label: "25 min" } },
      },
    },
    changes: [
      "Un cœur de cream cheese à la ciboulette, glissé dans chaque boule",
      "Des boules grosses comme une balle de golf, au lieu d'une noix",
      "25 minutes de four au lieu de 15 à 20",
    ],
  },
} satisfies RecipePageTexts;
