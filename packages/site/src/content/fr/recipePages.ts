import type { AlternativeText, RecipePageTexts } from "../recipePageTexts";

/*
 * The recipe pages in French — the journal's own words. Keyed as the structure is
 * (`recipePageStructures`): groups and steps by id, lines and alternatives by ref, utensils and
 * cuts by key. A declination says only what it rewrites, keyed by what its changes bring.
 */

const phoTip = "Ajouter l'anis étoilé en fin de cuisson, jamais avant — il devient amer.";
const chickenTip =
  "Ne jamais laisser bouillir le poulet : à gros bouillons, sa chair se défait et le bouillon se trouble.";
const vegetableTip =
  "Le bouillon de légumes ne gagne rien à cuire plus d'une heure : passé ce temps, le radis le rend amer.";

/** The soy sauce offered to a reader who eats no fish — `from` the words the steps cite the nuoc-mâm with. */
const soyForFish = (from: string, to: string): AlternativeText => ({
  label: "Sans poisson",
  comment: "plus sucrée, sale un peu plus",
  rewrites: [{ from, to }],
});

/** The laab's utensils, as the family names them — each recipe says its own cleaver. */
const laabUtensils = {
  steamer: {
    name: "Panier à riz gluant et sa marmite",
    fallback: "À défaut, un cuit-vapeur tapissé d'un linge humide.",
  },
  krok: {
    name: "Mortier et pilon",
    fallback: "À défaut, un moulin à café, par à-coups.",
  },
  wok: { name: "Wok", fallback: "À défaut, une grande poêle." },
  saucepan: { name: "Casserole" },
};

const dippingBowls = {
  name: "Coupelles, une par convive",
  fallback: "À défaut, une soucoupe fait l'affaire.",
};

export const recipePages = {
  /* ===== Phở bò — the mother ================================================ */
  "pho-bo": {
    short: "au bœuf",
    family: { name: "phở" },
    lead: "La soupe qui réveille Hanoï — bouillon clair mijoté toute la nuit, bœuf saisi par le bouillon brûlant.",
    difficulty: "difficulté : ça se mérite, mais ça se fait !",
    place: {
      label: "Hanoï",
      note: "rue Bát Đàn, dans le vieux quartier : une adresse de phở connue pour sa file d'attente du matin",
    },
    story: {
      text: "Le phở est né dans le nord du Viêt Nam au début du XXe siècle, entre Nam Định et Hanoï ; ses parentés, cuisine chinoise ou pot-au-feu français, se discutent encore. À Hanoï, il se mange surtout le matin, dans la rue, un bouillon clair que l'on relève à table d'un trait de citron vert, de piment ou de vinaigre à l'ail. Parti vers le Sud avec les migrants de 1954, il y a pris les germes de soja et l'assiette d'herbes, puis le monde avec la diaspora après 1975. En 2024, le savoir-faire du phở de Hanoï a été inscrit au patrimoine culturel immatériel national du Viêt Nam. Depuis 2017, le 12 décembre est le jour du phở.",
      place: "Hà Nội",
    },
    sketch: {
      caption: "un bol de phở bò, ses herbes à côté",
      imageNote: "bol de phở, baguettes, herbes",
    },
    postcard: {
      alt: "La tour de la Tortue sur son îlot herbeux, au milieu du lac Hoàn Kiếm noyé de brume au petit matin ; son reflet dans l'eau immobile, les arbres et les vieux immeubles de la rive estompés, une branche de saule au premier plan",
      caption: "le lac Hoàn Kiếm, au petit matin",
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
        body: [
          "[[dry-toast|Faire griller à sec]] les oignons et le gingembre coupés en deux, ((jusqu'à ce qu'ils noircissent légèrement)).",
          "Les ajouter à l'eau avec les os, [[cinnamon-stick|la cannelle]] et [[black-cardamom|la cardamome noire]].",
          "Laisser [[simmer|frémir]] 3 h, sans jamais bouillir.",
          "Ajouter [[star-anise|l'anis étoilé]] pour la dernière demi-heure.",
        ],
        cook: { timer: { label: "3 h" }, tip: phoTip },
      },
      skim: {
        title: "L'écume",
        body: [
          "[[skim|Écumer]] régulièrement : un bouillon de phở se juge à sa clarté.",
          "Saler [[fish-sauce|au nuoc-mâm]] en fin de cuisson seulement.",
        ],
      },
      noodles: {
        title: "Les nouilles",
        body: [
          "[[blanch|Blanchir]] les bánh phở 30 s dans l'eau bouillante, pas plus, une portion à la fois dans le [[noodle-basket|vợt trụng]].",
          "Les égoutter et les répartir dans les bols chauds.",
        ],
        cook: { timer: { label: "30 s" } },
      },
      assembly: {
        title: "Le dressage",
        body: [
          "Poser sur les nouilles les tranches de bœuf cru [[slice-against-grain|taillées contre le fil]] : le bouillon brûlant les saisit.",
          "Ajouter la [[scallion|ciboule]] [[slice-thin|émincée]], la [[cilantro|coriandre]] et le citron vert{{garlic-vinegar|, et un filet de [[garlic-vinegar|dấm tỏi]]}}.",
          "Servir sans attendre.",
        ],
      },
      "hot-sauce": {
        title: "La sauce piquante",
        body: "Mélanger la sauce hoisin et la sriracha, une coupelle par convive : chacun y trempe sa viande.",
      },
    },
    tip: phoTip,
    equipment: {
      stockpot: {
        name: "Grande marmite, 8 l environ",
        fallback:
          "À défaut, la plus grande cocotte, en rajoutant de l'eau chaude en cours de cuisson.",
      },
      "cast-iron-pan": {
        name: "Poêle en fonte, pour griller oignons et gingembre",
        fallback: "À défaut, les passer directement sur la flamme du gaz, ou sous le gril du four.",
      },
      "fine-strainer": {
        name: "Passoire fine",
        fallback: "À défaut, tapisser une passoire ordinaire d'un linge propre.",
      },
      "noodle-basket": {
        name: "Vợt trụng, le panier à nouilles",
        fallback: "À défaut, une petite passoire à manche fait l'affaire.",
      },
      "dipping-bowls": dippingBowls,
    },
  },

  /* ===== Phở gà — near: the same bowl, another broth ======================== */
  "pho-ga": {
    short: "au poulet",
    lead: "Le phở des matins sans bœuf — un poulet fermier, un bouillon clair où le gingembre parle plus fort.",
    difficulty: "difficulté : plus court que le bò, et pas moins bon",
    place: {
      label: "Hanoï",
      note: "le vieux quartier de Hanoï, où le phở gà se sert le matin comme le phở bò",
    },
    story: {
      text: "Le phở gà est le phở au poulet de Hanoï, servi aux mêmes heures que le phở bò. Selon un récit répandu, il s'est imposé vers 1939, quand l'administration coloniale interdit la vente de bœuf certains jours de la semaine. Son bouillon se fait avec un poulet entier, souvent fermier, et se relève de gingembre grillé. À Hanoï, des feuilles de citronnier finement ciselées tombent sur le bol au dernier moment : c'est sa signature.",
      place: "Hà Nội",
    },
    sketch: {
      caption: "le phở gà, ses feuilles de citronnier",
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
        body: [
          "[[dry-toast|Faire griller à sec]] les oignons et le gingembre coupés en deux.",
          "Mettre le poulet entier et les carcasses dans l'eau froide.",
          "Ajouter les oignons, le gingembre et [[cinnamon-stick|la cannelle]].",
          "Laisser [[simmer|frémir]] 1 h 30 : le poulet doit rester entier.",
          "Ajouter [[star-anise|l'anis étoilé]] pour la dernière demi-heure.",
        ],
        cook: { timer: { label: "1 h 30" }, tip: chickenTip },
      },
      chicken: {
        title: "Le poulet",
        body: [
          "Sortir le poulet et le laisser tiédir.",
          "Effilocher la chair à la main.",
          "Remettre la peau et les os dans la marmite : ils n'ont pas fini leur travail.",
        ],
      },
      assembly: {
        body: [
          "Poser le poulet effiloché sur les nouilles.",
          "Ajouter la [[scallion|ciboule]] [[slice-thin|émincée]], la [[cilantro|coriandre]], les feuilles de combava et le citron vert{{garlic-vinegar|, et un filet de [[garlic-vinegar|dấm tỏi]]}}.",
          "Servir sans attendre.",
        ],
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
    place: {
      label: "Huế",
      note: "pagode Từ Hiếu, l'une des pagodes de Huế, ville des moines et de la cuisine végétarienne",
    },
    story: {
      text: "Le phở chay est la version végétarienne du phở, celle de la cuisine bouddhiste vietnamienne, l'ẩm thực chay. Huế, ancienne capitale impériale et ville des pagodes, en est l'un des foyers. Le bouillon y remplace les os par les champignons, le radis blanc et parfois un fruit qui le sucre, et la sauce de soja tient lieu de nước mắm. Beaucoup de Vietnamiens mangent chay le premier et le quinzième jour du mois lunaire.",
      place: "Huế",
    },
    sketch: {
      caption: "le phở chay, son tofu doré",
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
        body: [
          "[[dry-toast|Faire griller à sec]] les oignons et le gingembre.",
          "Les mettre dans l'eau froide avec le radis, les carottes, les shiitakés et leur eau de trempage.",
          "Ajouter la pomme et [[cinnamon-stick|la cannelle]].",
          "Laisser [[simmer|frémir]] 1 h, pas plus.",
          "Ajouter [[star-anise|l'anis étoilé]] pour la dernière demi-heure.",
        ],
        cook: { timer: { label: "1 h" }, tip: vegetableTip },
      },
      skim: {
        body: [
          "[[skim|Écumer]] les premières minutes.",
          "Puis filtrer le bouillon.",
          "Saler à la sauce soja en fin de cuisson.",
          "Goûter, et resaler s'il le faut.",
        ],
      },
      tofu: {
        title: "Le tofu",
        body: [
          "Éponger le tofu.",
          "Le couper en tranches d'un demi-centimètre.",
          "Le dorer à la poêle dans un filet d'huile, 2 min par face.",
        ],
      },
      assembly: {
        body: [
          "Poser le tofu doré sur les nouilles.",
          "Ajouter la [[scallion|ciboule]] [[slice-thin|émincée]], la [[cilantro|coriandre]] et le citron vert{{garlic-vinegar|, et un filet de [[garlic-vinegar|dấm tỏi]]}}.",
          "Verser le bouillon brûlant par-dessus.",
        ],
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
    place: {
      label: "Ngũ Xã",
      note: "l'île de Ngũ Xã, sur le lac Trúc Bạch, où se suivent les adresses de phở cuốn",
    },
    story: {
      text: "Le phở cuốn roule la nouille de riz en grande feuille autour de bœuf sauté à l'ail et d'herbes, sans bouillon. On le dit né sur l'île de Ngũ Xã, au bord du lac Trúc Bạch, le jour où une cuisine aurait manqué de bouillon : le récit n'est pas daté. Les rouleaux se trempent dans une sauce aigre-douce au nước mắm et se mangent à la main, à partager. Le quartier aligne aujourd'hui des restaurants qui en ont fait leur spécialité.",
      place: "Ngũ Xã, Hà Nội",
    },
    sketch: {
      caption: "les rouleaux et leur sauce",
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
        body: [
          "Faire fondre le sucre dans l'eau tiède.",
          "Ajouter [[dipping-sauce:fish-sauce|le nuoc-mâm]], le jus de citron vert et l'ail pilé{{birds-eye-chili|, puis le piment}}.",
          "Goûter : ni trop salée, ni trop sucrée.",
        ],
      },
      beef: {
        title: "Le bœuf",
        body: [
          "Mélanger le bœuf avec l'ail haché et [[rolls:fish-sauce|le nuoc-mâm]].",
          "Laisser mariner 10 min.",
          "Le saisir à feu vif dans l'huile, 2 min à peine : il doit rester rosé.",
        ],
        cook: { timer: { label: "10 min" } },
      },
      roll: {
        title: "Les rouleaux",
        body: [
          "Déplier une feuille de nouille.",
          "Y poser une feuille de laitue, quelques brins d'herbes et une cuillerée de bœuf.",
          "Rouler serré, sans replier les côtés.",
        ],
      },
      serve: {
        title: "À table",
        body: [
          "Dresser les rouleaux côte à côte.",
          "Servir la sauce dans des coupelles : chacun y trempe le sien, et on recommence.",
        ],
      },
    },
    tip: "Les feuilles se déchirent froides : les passer dix secondes à la vapeur avant de rouler.",
    equipment: {
      wok: {
        name: "Poêle ou wok",
        fallback: "À défaut, la plus grande poêle de la cuisine.",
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
    difficulty: "difficulté : facile, avec un mortier",
    place: {
      label: "Khon Kaen",
      note: "le marché de nuit, où chaque étal de som tam a son mortier",
    },
    story: {
      text: "Le som tam vient du Laos et de l'Isan, le Nord-Est thaïlandais, où il s'appelle tam mak hoong ; la papaye, elle, est arrivée d'Amérique par le commerce maritime des XVIe et XVIIe siècles. Il a gagné Bangkok avec les migrants de l'Isan au milieu du XXe siècle, et la ville en a fait le som tam thai, plus sucré, aux cacahuètes et aux crevettes séchées. Sa version de l'Isan, le som tam pu pla ra, garde le poisson fermenté et le crabe. Il se pile à la commande, au krok, et se mange avec du riz gluant et du poulet grillé. Son surnom, « pok pok », imite le bruit du pilon.",
      place: "Khon Kaen",
    },
    sketch: {
      caption: "som tam, krok et pilon",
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
                  { from: "Peler et épépiner la papaye verte", to: "Peler les carottes" },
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
        body: [
          "[[green-papaya|Peler et épépiner la papaye verte]].",
          "Tailler en [[julienne|julienne]] grossière, en longs bâtonnets d'à peine 2 mm.",
          "Garder au frais dans l'eau froide : tout n'en sera que plus croquant.",
          "Égoutter au moment de piler.",
        ],
      },
      base: {
        title: "L'ail et le piment",
        body: "Dans le [[krok|krok]], [[pound|piler]] l'ail et [[birds-eye-chili|le piment]], ((jusqu'à une pâte grossière)).",
      },
      crunch: {
        title: "Le sucre et le croquant",
        body: [
          "Ajouter [[palm-sugar|le sucre de palme]]{{dried-shrimp|, les crevettes séchées}}{{peanut|, les cacahuètes}}.",
          "Piler encore quelques coups : le sucre fond, le reste se brise à peine.",
        ],
      },
      bruise: {
        title: "Meurtrir",
        body: [
          "Ajouter [[yardlong-bean|les haricots]] et la tomate.",
          "Les écraser juste assez, ((jusqu'à ce qu'ils rendent leur jus)).",
        ],
      },
      dressing: {
        title: "L'assaisonnement",
        body: [
          "Presser le citron vert au-dessus du mortier.",
          "Jeter les écorces dedans.",
          "Verser [[fish-sauce|le nuoc-mâm]].",
          "Goûter au bout de la cuillère : acide, salé, sucré, piquant, aucun ne doit dominer.",
        ],
      },
      toss: {
        title: "La papaye au pilon",
        body: [
          "Verser [[green-papaya|la papaye]].",
          "Frapper d'une main, retourner de l'autre à la cuillère, une minute à peine, ((jusqu'à ce que tout s'imbibe sans ramollir)).",
          "Servir aussitôt, le jus au fond de l'assiette.",
        ],
        cook: { timer: { label: "1 min" } },
      },
    },
    tip: "On ne broie pas la papaye, on la meurtrit. Le pilon tape, la cuillère retourne, au même rythme — c'est ce bruit-là, « pok pok », qui a donné son surnom à la salade.",
    equipment: {
      krok: {
        name: "Krok, le mortier de terre et son pilon",
        fallback: "À défaut, un saladier solide et un rouleau à pâtisserie.",
      },
      shredder: {
        name: "Couteau d'office ou râpe à julienne",
        fallback: "À défaut, une râpe à gros trous, en longs passages.",
      },
      spoon: {
        name: "Une grande cuillère, pour retourner",
        fallback: "À défaut, une spatule fait l'affaire.",
      },
    },
  },
  /* ===== Flamiche au maroilles ============================================= */
  "flamiche-au-maroilles": {
    short: "tarte levée au maroilles",
    lead: "Une pâte levée au beurre où s'enfoncent de larges tranches de maroilles : elle sort du four dorée, le fromage fondu dans la crème.",
    difficulty: "difficulté : facile, mais la pâte lève deux fois",
    place: {
      label: "Maroilles, Avesnois",
      note: "le bourg qui a donné son nom au fromage ; de son abbaye, fondée vers 650 et détruite à la Révolution, restent le moulin et la grange dîmière, devenue la Maison du Parc naturel régional de l'Avesnois",
    },
    story: {
      text: "Spécialité de l'Avesnois et de la Thiérache, le bocage à cheval sur le Nord et l'Aisne, la flamiche se fait avec le fromage du pays. Le maroilles doit son nom au bourg de Maroilles et à son abbaye, dont les moines, selon la tradition, l'affinaient déjà au Xe siècle. Reconnu en appellation d'origine depuis 1976, il garde la forme carrée des anciens moules taillés dans le bois de Thiérache. La flamiche n'est pas la tarte au maroilles : elle se fait sur une pâte levée où l'on enfonce les tranches de fromage, quand la tarte se monte sur une pâte brisée. Elle se mange brûlante, en parts, avec une salade de chicons et une bière du pays.",
      place: "Maroilles",
    },
    sketch: {
      caption: "flamiche, chicons et bière",
      imageNote: "flamiche dorée dans sa tourtière, une part servie, chicons et bière",
    },
    postcard: {
      alt: "Vue de Maroilles depuis la rive : le grand moulin de brique aux encadrements de pierre et au haut toit d'ardoise, sa roue au bord de la rivière bordée de saules ; à droite, la longue grange dîmière ; à gauche, des prés bordés de haies où paissent des vaches, et au fond le village et son clocher.",
      caption: "le moulin de l'abbaye, à Maroilles",
      printed: "MAROILLES — Le moulin de l'abbaye",
    },
    ingredients: {
      dough: {
        title: "La pâte",
        items: {
          milk: { prep: "tiède" },
          "fresh-yeast": {
            note: "au rayon frais",
            alternatives: {
              "dry-yeast": {
                note: "en sachet",
                rewrites: [{ from: "la levure", to: "la levure sèche" }],
              },
            },
          },
          egg: { prep: "battu" },
          butter: { prep: "fondu" },
        },
      },
      topping: {
        title: "La garniture",
        items: {
          maroilles: { note: "un mignon", prep: "en tranches, la croûte des côtés retirée" },
          "black-pepper": { prep: "du moulin" },
        },
      },
    },
    steps: {
      dough: {
        title: "La pâte",
        body: [
          "Délayer [[fresh-yeast|la levure]] dans le lait tiède avec le sucre.",
          "Mettre la farine et le sel dans une terrine, et creuser un puits.",
          "Y verser l'œuf battu et le beurre fondu, puis le lait à la levure.",
          "[[knead|Pétrir]] 10 min, ((jusqu'à une pâte lisse et souple, qui se détache des doigts)).",
        ],
      },
      rise: {
        title: "La levée",
        body: "Couvrir d'un linge et laisser lever 1 h dans un endroit tiède, ((jusqu'à ce que la pâte ait doublé de volume)).",
        cook: { timer: { label: "1 h" } },
      },
      cheese: {
        title: "Le maroilles",
        body: [
          "Retirer la croûte des côtés du [[maroilles|maroilles]], et garder celle du dessus et du dessous.",
          "Le couper en tranches d'un demi-centimètre.",
        ],
      },
      shape: {
        title: "Dans la tourtière",
        body: [
          "Chemiser la tourtière de papier cuisson.",
          "Écraser la pâte, puis l'étaler du bout des doigts dans la tourtière, en remontant un petit bord.",
          "Y étaler la crème fraîche, et poivrer généreusement.",
          "Enfoncer les tranches de maroilles dans la pâte, bien serrées.",
        ],
      },
      proof: {
        title: "La seconde levée",
        body: [
          "Laisser lever encore 30 min, ((jusqu'à ce que la pâte gonfle autour du fromage)).",
          "Préchauffer le four à [[oven:200]] pendant ce temps.",
        ],
        cook: { timer: { label: "30 min" } },
      },
      bake: {
        title: "Au four",
        body: [
          "Enfourner 25 min, ((jusqu'à ce que la pâte soit dorée et le fromage fondu, bouillonnant)).",
          "Servir brûlant, coupé en parts.",
        ],
        cook: { timer: { label: "25 min" } },
      },
    },
    tip: "Si le fromage reste pâle en fin de cuisson, passer la flamiche 2 min sous le gril : il doit bouillonner et roussir par endroits.",
    equipment: {
      "mixing-bowl": { name: "Une grande terrine" },
      "tart-tin": {
        name: "Une tourtière de 28 cm",
        fallback: "À défaut, un moule à manquer de 26 cm.",
      },
    },
  },
  /* ===== Pão de queijo ====================================================== */
  "pao-de-queijo": {
    short: "petits pains au fromage",
    family: { name: "pão de queijo" },
    lead: "Des petits pains au fromage, croustillants dehors et élastiques dedans : de la fécule de manioc échaudée au lait bouillant, sans un gramme de farine de blé.",
    difficulty: "difficulté : facile, mais les mains collent",
    place: {
      label: "Mercado Central, Belo Horizonte",
      note: "le marché du centre, fondé en 1929 et racheté en 1964 par ses commerçants : quelque 400 boutiques, dont une cinquantaine de fromageries, et des comptoirs où le pão de queijo se prend chaud, avec un café",
    },
    story: {
      text: "Le pão de queijo vient du Minas Gerais, où le blé, importé, était rare et cher : la fécule de manioc, le polvilho, a pris sa place. Son origine n'est pas documentée : un récit le fait naître dans les fermes laitières du XVIIIe siècle, mais il apparaît à peine dans les archives et les cahiers de recettes avant le XXe. Le fromage qu'il demande, le queijo minas artesanal, est enregistré au patrimoine du Brésil depuis 2008 et inscrit depuis 2024 sur la liste du patrimoine culturel immatériel de l'UNESCO. Il se mange chaud, au petit-déjeuner ou au café de l'après-midi, avec un cafezinho ; dans les padarias du Minas, c'est le produit le plus vendu après le pão francês. Répandu dans tout le Brésil depuis les années 1950, vendu surgelé et exporté depuis les années 1990, il a même son jour, le 17 août.",
      place: "Mercado Central, Belo Horizonte",
    },
    sketch: {
      caption: "pães de queijo et cafezinho",
      imageNote: "panier de petits pains dorés, cafezinho",
    },
    postcard: {
      alt: "Carte-photo ancienne, en sépia : une rue pavée en pente d'Ouro Preto, bordée de maisons coloniales à fenêtres à guillotine et à balcons de fer ; à gauche, un escalier de pierre monte vers une maison à l'étage ; deux garçons, l'un en chapeau, s'adossent au mur à droite ; au fond, une colline verte",
      caption: "Ouro Preto, rua do Paraná, décembre 1923",
      credit:
        "Auteur inconnu, décembre 1923 · Museu Paulista (USP), via Wikimedia Commons · domaine public",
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
        body: [
          "Mélanger [[tapioca-starch|la fécule de manioc]] et le sel dans une grande terrine.",
          "Porter à ébullition le lait, l'eau et l'huile.",
          "[[scald-starch|Les verser d'un coup sur la fécule]].",
          "Mélanger vigoureusement à la cuillère en bois, ((jusqu'à une pâte grumeleuse, translucide par endroits, sans fécule sèche)).",
        ],
      },
      cheese: {
        title: "Le fromage",
        body: [
          "Laisser tiédir la pâte une dizaine de minutes : chaude, elle cuirait les œufs et ferait fondre le fromage.",
          "Ajouter [[comte|le comté]] et le parmesan râpés, et bien mélanger.",
        ],
        cook: { timer: { label: "10 min" } },
      },
      eggs: {
        title: "Les œufs, un à un",
        body: [
          "Ajouter les œufs un à un, en [[knead|pétrissant]] à la main entre chaque : plus facile qu'à la cuillère.",
          "Ou les incorporer au robot, feuille à vitesse lente : plus facile encore.",
          "La pâte colle, c'est normal ; si elle casse au lieu de coller, ajouter un œuf de plus.",
        ],
      },
      shape: {
        title: "Les boulettes",
        body: [
          "Préchauffer le four à [[oven:180]].",
          "Si la pâte colle trop pour être roulée, la mettre une demi-heure au frais.",
          "Les mains huilées, rouler des boulettes grosses comme une noix.",
          "Les poser sur une plaque couverte de papier cuisson, à 2 cm l'une de l'autre : elles gonflent.",
        ],
      },
      bake: {
        title: "Au four",
        body: [
          "Enfourner 15 à 20 min, ((jusqu'à ce que les pães de queijo soient bien ronds et à peine dorés)).",
          "Les manger dans les 5 minutes, sans se brûler.",
        ],
        cook: { timer: { label: "18 min" } },
      },
    },
    tip: "Avant d'enfourner, laisser les boulettes sécher un peu à l'air — ou une nuit au frais, la plaque couverte d'un torchon : leur surface croûte, et une croûte plus épaisse se forme à la cuisson.",
    equipment: {
      saucepan: { name: "Une casserole" },
      "mixing-bowl": { name: "Une grande terrine" },
      "wooden-spoon": { name: "Une cuillère en bois" },
      grater: {
        name: "Une râpe",
        fallback: "À défaut, du fromage déjà râpé, le plus sec possible.",
      },
      "baking-sheet": {
        name: "Une plaque de four",
        fallback: "À défaut, la lèchefrite, couverte de papier cuisson.",
      },
    },
  },
  /* ===== Pão de queijo recheado ============================================= */
  "pao-de-queijo-recheado": {
    short: "fourré",
    lead: "Le pão de queijo des padarias, gros comme une balle de golf, avec un cœur de fromage frais qui coule à la première bouchée.",
    difficulty: "difficulté : un peu de patience pour bien refermer chaque boule",
    place: {
      label: "Belo Horizonte",
      note: "la capitale du Minas Gerais, où padarias et lanchonetes vendent le pão de queijo nature ou fourré",
    },
    story: {
      text: "Le pão de queijo recheado est une déclinaison récente, celle des padarias et des lanchonetes : aucune source n'en date l'origine. On le fourre de requeijão cremoso, de doce de leite, de goiabada ou de calabresa, et à Belo Horizonte des maisons spécialisées en proposent des dizaines. Le requeijão cremoso le plus connu, le Catupiry, est né en 1911 à Lambari, dans le sud du Minas Gerais, chez un couple d'immigrants italiens, Mário Silvestrini et sa femme. Son nom vient du tupi et veut dire « excellent ». L'industrie du surgelé en vend aujourd'hui des versions fourrées, prêtes à cuire.",
      place: "Belo Horizonte",
    },
    sketch: {
      caption: "le cœur qui coule",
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
        body: [
          "{{chives|Mélanger [[cream-cheese|le cream cheese]] avec la ciboulette ciselée.}}",
          "Mettre la garniture 30 minutes au congélateur : froide et ferme, elle ne s'étale pas et ne fuit pas au four.",
        ],
        cook: { timer: { label: "30 min" } },
      },
      ready: {
        title: "Avant de façonner",
        body: [
          "Préchauffer le four à [[oven:180]].",
          "Si la pâte colle trop, la mettre une demi-heure au frais.",
        ],
      },
      shape: {
        title: "Les boules fourrées",
        body: [
          "Les mains huilées, aplatir en coupelle dans la paume un morceau de pâte gros comme une balle de golf.",
          "Poser au centre une cuillerée à café de garniture bien froide.",
          "Refermer en pinçant la pâte tout autour, sans laisser de trou.",
          "Rouler la boule pour la lisser.",
          "Poser les boules sur une plaque couverte de papier cuisson, à 3 cm l'une de l'autre.",
        ],
      },
      bake: {
        body: [
          "Enfourner 25 min environ, ((jusqu'à ce qu'ils soient bien dorés)).",
          "Les laisser reposer 5 minutes avant de mordre dedans : la garniture est brûlante.",
        ],
        cook: { timer: { label: "25 min" } },
      },
    },
    changes: [
      "Un cœur de cream cheese à la ciboulette, glissé dans chaque boule",
      "Des boules grosses comme une balle de golf, au lieu d'une noix",
      "25 minutes de four au lieu de 15 à 20",
    ],
  },
  /* ===== Laab moo — the mother ============================================== */
  "laab-moo": {
    short: "au porc",
    family: { name: "laab" },
    lead: "Le plat des fêtes lao : du porc haché au couteau, assaisonné de padaek et de riz gluant grillé, noyé d'herbes fraîches, qu'on pince d'une boulette de riz gluant.",
    difficulty: "difficulté : facile, une fois le riz grillé et pilé",
    place: {
      label: "Luang Prabang",
      note: "la ville de l'ancien palais royal : les recettes de son cuisinier, Phia Sing, publiées en 1981, comptent trois laabs — de poisson, de poulet sauvage et de buffle",
    },
    story: {
      text: "Le laab est le plat des Lao, au Laos comme en Isan, le Nord-Est thaïlandais, peuplé en majorité de Lao. Son origine n'est pas datée : en 1895, dans son Voyage dans le Laos, l'explorateur Étienne Aymonier le décrit déjà comme leur plat favori, du poisson frais haché avec des feuilles de citronnelle, du poisson fermenté et du piment. En lao, laab veut aussi dire la chance : il est de toutes les fêtes, Pi Mai, le Nouvel An lao, le baci, les mariages, les pendaisons de crémaillère. Il se mange tiède, avec une assiette de légumes et d'herbes crus et du riz gluant roulé en boulette au creux de la main, pour le pincer. Tenu pour le plat national du Laos, il est inscrit depuis le 1er décembre 2026 sur la liste représentative du patrimoine culturel immatériel de l'UNESCO, « symbole culinaire de l'identité culturelle lao ». La diaspora lao l'a emporté jusqu'aux États-Unis, où il s'écrit souvent larb.",
      place: "Luang Prabang",
    },
    sketch: {
      caption: "laab moo et panier de riz gluant",
      imageNote:
        "assiette de laab piquée d'herbes, panier de riz gluant, chou et haricots kilomètre",
    },
    postcard: {
      alt: "Lithographie ancienne en camaïeu sépia : Luang Prabang vue de l'autre rive du Mékong ; les toits de la ville s'étagent au pied de la colline du Phou Si, coiffée de son stupa, devant une chaîne de montagnes ; des pirogues sur le fleuve, des barrages de pêche sur un banc de sable, deux hommes debout sur la berge au premier plan ; imprimé en tête « Laos siamois », en pied « Ville de Luang-Prabang »",
      caption: "Luang Prabang depuis le Mékong, 1867",
      credit:
        "Louis Delaporte (dessin), Eugène Cicéri (lithographie), 1873 · Getty Research Institute, via Internet Archive · domaine public",
    },
    ingredients: {
      rice: { title: "Le riz gluant", items: { "sticky-rice": { prep: "à tremper la veille" } } },
      "khao-khua": {
        title: "Le khao khua",
        note: "Du riz gluant cru, grillé à sec puis pilé : le parfum du laab.",
        items: { "sticky-rice": { prep: "cru, à griller et piler" } },
      },
      meat: {
        title: "Le porc",
        items: {
          pork: { note: "de l'épaule", prep: "haché au couteau" },
          "pork-skin": { prep: "bouillie, en lanières, comme au Laos" },
          "pork-liver": { prep: "en fines lamelles, blanchi" },
        },
      },
      seasoning: {
        title: "L'assaisonnement",
        items: {
          padaek: {
            note: "cuit, en bocal",
            comment: "le sel et la profondeur du laab",
            alternatives: {
              "fish-sauce": {
                comment: "plus net, moins profond",
                rewrites: [
                  { from: "le padaek", to: "le nuoc-mâm" },
                  { from: "de padaek", to: "de nuoc-mâm" },
                ],
              },
              "soy-sauce": {
                label: "Sans poisson",
                comment: "plus sucrée, sale un peu plus",
                rewrites: [
                  { from: "le padaek", to: "la sauce soja claire" },
                  { from: "de padaek", to: "de sauce soja" },
                ],
              },
            },
          },
          lime: { prep: "pressé" },
          "chili-flakes": {
            comment: "la dose adoucie",
            alternatives: {
              "chili-flakes": { label: "Plus relevé", comment: "la dose du Laos" },
              "espelette-pepper": { label: "Plus doux", comment: "fruité, à peine piquant" },
            },
          },
          "birds-eye-chili": {
            prep: "entiers, à côté",
            comment: "chacun pique à son goût",
            alternatives: {
              "birds-eye-chili": {
                label: "Plus relevé",
                prep: "émincés dans le laab",
                comment: "comme au Laos",
                rewrites: [
                  {
                    from: "Garder les piments frais entiers : chacun les croquera à côté.",
                    to: "Émincer les piments frais et les mélanger au laab.",
                  },
                ],
              },
            },
          },
        },
      },
      garlic: {
        title: "L'ail frit",
        note: "Comme au nord du Laos : un croquant doré sur les herbes.",
        items: { garlic: { prep: "émincé" } },
      },
      herbs: {
        title: "Les herbes",
        note: "Au dernier moment, sur la viande tiédie : elles ne doivent pas flétrir.",
        items: {
          shallot: { prep: "émincées finement" },
          scallion: { prep: "en rondelles" },
          cilantro: { prep: "ciselée" },
          mint: { prep: "effeuillée" },
          "banana-flower": {
            note: "fraîche, ou en saumure",
            prep: "émincée finement, dans l'eau citronnée",
          },
        },
      },
      side: {
        title: "L'assiette d'à côté",
        note: "Des légumes crus et des herbes, à croquer entre deux bouchées.",
        items: {
          cabbage: { prep: "en quartiers" },
          cucumber: { prep: "en bâtonnets" },
          "yardlong-bean": {
            prep: "en tronçons",
            alternatives: {
              "green-bean": {
                comment: "plus tendres",
                rewrites: [{ from: "les haricots kilomètre", to: "les haricots verts" }],
              },
            },
          },
          culantro: { name: "coriandre longue" },
        },
      },
    },
    steps: {
      rice: {
        title: "Le riz gluant",
        body: [
          "La veille, couvrir le [[rice:sticky-rice|riz gluant]] d'eau froide et le laisser tremper toute la nuit, 4 h au moins.",
          "L'égoutter et l'étaler dans le [[sticky-rice-steamer|panier à riz gluant]], posé sur sa marmite d'eau bouillante.",
          "Couvrir et cuire 25 min à la vapeur.",
          "À mi-cuisson, retourner le riz d'un bloc.",
          "Le garder dans son panier, sous un linge.",
        ],
        cook: { timer: { label: "25 min" } },
      },
      "khao-khua": {
        title: "Le khao khua",
        body: [
          "[[dry-toast|Faire griller à sec]] le [[khao-khua:sticky-rice|riz gluant cru]] dans le wok, à feu moyen, 8 à 10 min, en remuant sans cesse, ((jusqu'à ce qu'il soit brun noisette et sente le pop-corn)).",
          "Le laisser tiédir.",
          "[[pound|Le piler]] au mortier, ((jusqu'à une poudre grossière, comme du sable)).",
        ],
        cook: { timer: { label: "10 min" } },
      },
      skin: {
        title: "La couenne",
        body: [
          "Faire bouillir la [[pork-skin|couenne]] 30 min dans une casserole d'eau salée, ((jusqu'à ce qu'elle se laisse percer sans résister)).",
          "L'égoutter et la laisser refroidir.",
          "La tailler en fines lanières.",
        ],
        cook: { timer: { label: "30 min" } },
      },
      liver: {
        title: "Le foie",
        body: "Plonger le [[pork-liver|foie]] 1 min dans l'eau bouillante, le temps qu'il raffermisse, puis l'égoutter.",
        cook: { timer: { label: "1 min" } },
      },
      garlic: {
        title: "L'ail frit",
        body: [
          "Faire dorer l'[[garlic:garlic|ail]] dans l'[[neutral-oil|huile]], à feu doux, 3 min, ((jusqu'à ce qu'il soit blond et croustillant)).",
          "L'égoutter sur du papier absorbant.",
        ],
        cook: { timer: { label: "3 min" } },
      },
      chop: {
        title: "Le hachis",
        body: [
          "Tailler le [[pork|porc]] en lamelles.",
          "[[hand-chop|Le hacher au couperet]], en tous sens, ((jusqu'à un hachis grossier et aéré)).",
          "Ou le faire hacher gros par le boucher.",
        ],
      },
      cook: {
        title: "La cuisson",
        body: [
          "Mettre le hachis dans le wok sec avec l'[[meat:water|eau]], à feu moyen.",
          "Remuer 4 à 5 min en écrasant les grumeaux à la spatule, ((jusqu'à ce que la viande ne soit plus rosée, pas plus : elle doit rester tendre)).",
          "Hors du feu, laisser tiédir 5 min.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      season: {
        title: "L'assaisonnement",
        body: [
          "Ajouter [[padaek|le padaek]]{{lime|, le jus du citron vert}}, le [[chili-flakes|piment en flocons]]{{msg|, le glutamate}}{{pork-skin|, les lanières de couenne}}{{pork-liver|, le foie}}, puis mélanger.",
          "Ajouter le khao khua : il boit le jus.",
          "Goûter et rectifier d'un trait [[padaek|de padaek]], ((jusqu'à ce que le laab soit salé, acidulé, fumé)).",
          "[[birds-eye-chili|Garder les piments frais entiers : chacun les croquera à côté.]]",
        ],
      },
      herbs: {
        title: "Les herbes",
        body: [
          "Au dernier moment, ajouter l'[[herbs:shallot|échalote]], la [[scallion|ciboule]], la [[cilantro|coriandre]] et la menthe.",
          "{{banana-flower|Ajouter la fleur de bananier égouttée.}}",
          "{{garlic|Parsemer d'ail frit.}}",
          "Mélanger sans écraser.",
        ],
      },
      serve: {
        title: "Le service",
        body: [
          "Servir le laab tiède ou à température ambiante.",
          "Poser à côté le riz gluant dans son panier, le chou, le concombre et [[yardlong-bean|les haricots kilomètre]]{{culantro|, et les feuilles de [[culantro|coriandre longue]]}}.",
          "À table, prendre une pincée de riz et la rouler en boulette au creux de la main.",
          "Pincer le laab avec la boulette ; une feuille de chou sert de cuillère.",
        ],
      },
    },
    tip: "Griller le riz jusqu'au brun noisette, jamais plus pâle : c'est lui qui donne au laab son parfum de pop-corn. Pilé gros, il crisse sous la dent. Il se garde plusieurs semaines au sec : autant en griller un bocal d'avance.",
    equipment: {
      ...laabUtensils,
      cleaver: {
        name: "Couperet ou grand couteau",
        fallback: "À défaut, faire hacher le porc gros par le boucher.",
      },
    },
  },
  /* ===== Laab kai — chicken, Luang Prabang's grilled paste ===================== */
  "laab-kai": {
    short: "au poulet, à la pâte grillée",
    lead: "Le laab de Luang Prabang : du poulet haché au couteau, lié d'une pâte d'aubergine, d'échalote et de piment grillés, et d'une louche de bouillon.",
    difficulty: "difficulté : moyenne, pour la pâte grillée et le bouillon",
    place: {
      label: "Palais royal, Luang Prabang",
      note: "l'ancien palais royal, le Haw Kham, bâti à partir de 1904 et aujourd'hui Musée national de Luang Prabang : Phia Sing y dirigeait les cuisines et les cérémonies de la cour",
    },
    story: {
      text: "Le laab se fait aussi au poulet, comme au canard, au poisson ou aux champignons. Phia Sing, chef des cuisines du palais royal de Luang Prabang et maître de ses cérémonies, en a laissé une recette au poulet sauvage, le lap kai pa. Il le liait d'un kheuang lap, « les ingrédients du lap » : des piments secs grillés, des échalotes, de l'ail et de petites aubergines rondes passés sur la braise, pilés avec du galanga ; il le détendait d'un bouillon sans nuoc-mâm. Il a mis ses recettes par écrit à la fin de sa vie, en 1967 ; le diplomate britannique Alan Davidson les a publiées en 1981 sous le titre Traditional Recipes of Laos.",
      place: "Haw Kham, Luang Prabang",
    },
    sketch: {
      caption: "laab kai et son kheuang lap",
      imageNote: "laab de poulet, mortier et aubergines grillées",
    },
    ingredients: {
      broth: {
        title: "Le bouillon",
        items: { "chicken-giblets": { note: "foie et gésier", prep: "comme à Luang Prabang" } },
      },
      paste: {
        title: "Le kheuang lap",
        note: "Grillé à sec puis pilé : la pâte de Luang Prabang.",
        items: {
          "dried-red-chili": {
            comment: "la dose adoucie",
            alternatives: {
              "dried-red-chili": {
                label: "Plus relevé",
                comment: "la dose de Phia Sing",
                rewrites: [
                  {
                    from: "Ajouter le piment sec pour les 2 dernières minutes.",
                    to: "Ajouter les piments secs pour les 2 dernières minutes.",
                  },
                ],
              },
              "espelette-pepper": {
                label: "Plus doux",
                comment: "pilé sans être grillé",
                rewrites: [
                  {
                    from: "Ajouter le piment sec pour les 2 dernières minutes.",
                    to: "Le piment d'Espelette, lui, ira directement au mortier.",
                  },
                ],
              },
            },
          },
          shallot: { prep: "en chemise" },
          garlic: { prep: "en chemise" },
          "thai-eggplant": {
            note: "petites et rondes",
            comment: "une amertume qui tient tête au piment",
            alternatives: {
              eggplant: {
                prep: "en tranches épaisses",
                comment: "plus douce, moins amère",
                rewrites: [{ from: "les aubergines", to: "les tranches d'aubergine" }],
              },
            },
          },
        },
      },
      meat: {
        title: "Le poulet",
        items: { chicken: { note: "des cuisses désossées", prep: "haché au couteau" } },
      },
      herbs: { items: { "makrut-lime-leaf": { prep: "en fines lanières" } } },
    },
    steps: {
      broth: {
        title: "Le bouillon",
        body: [
          "Mettre la [[chicken-carcass|carcasse]]{{chicken-giblets| et les abats}} dans une casserole avec l'[[broth:water|eau]].",
          "Porter à frémissement, puis laisser [[simmer|frémir]] 20 min en [[skim|écumant]].",
          "Garder le bouillon.",
          "{{chicken-giblets|Émincer finement le foie et le gésier.}}",
        ],
        cook: { timer: { label: "20 min" } },
      },
      paste: {
        title: "Le kheuang lap",
        body: [
          "Mettre dans le wok bien chaud, sans matière grasse, le [[galangal|galanga]], les [[paste:shallot|échalotes]] et l'[[paste:garlic|ail]] dans leur peau, et [[thai-eggplant|les aubergines]].",
          "[[dry-toast|Les faire griller]] 10 min en les retournant, ((jusqu'à ce qu'ils noircissent par endroits et embaument)).",
          "[[dried-red-chili|Ajouter le piment sec pour les 2 dernières minutes.]]",
          "Peler les échalotes et l'ail.",
          "[[pound|Piler]] le tout au mortier, ((jusqu'à une pâte grossière)).",
        ],
        cook: { timer: { label: "10 min" } },
      },
      chop: {
        body: [
          "Tailler le [[chicken|poulet]] en lamelles.",
          "[[hand-chop|Le hacher au couperet]], en tous sens, ((jusqu'à un hachis grossier et aéré)).",
        ],
      },
      cook: {
        body: [
          "Mettre le hachis dans le wok avec 100 ml de bouillon, à feu moyen.",
          "Remuer 4 à 5 min en écrasant les grumeaux, ((jusqu'à ce qu'il blanchisse)).",
          "Hors du feu, le laisser tiédir 5 min.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      season: {
        body: [
          "Ajouter le kheuang lap, [[padaek|le padaek]]{{lime|, le jus du citron vert}}{{msg|, le glutamate}}{{chicken-giblets|, les abats émincés}} et 4 c. à s. de bouillon, puis mélanger.",
          "Ajouter le khao khua : il boit le jus.",
          "Goûter et rectifier d'un trait [[padaek|de padaek]].",
          "[[birds-eye-chili|Garder les piments frais entiers : chacun les croquera à côté.]]",
        ],
      },
      herbs: {
        body: [
          "Au dernier moment, ajouter l'[[herbs:shallot|échalote]], la [[scallion|ciboule]], la [[cilantro|coriandre]], la menthe et le [[makrut-lime-leaf|combava]].",
          "{{banana-flower|Ajouter la fleur de bananier égouttée.}}",
          "{{garlic|Parsemer d'ail frit.}}",
          "Mélanger sans écraser.",
        ],
      },
    },
    changes: [
      "Des cuisses de poulet hachées au couteau, à la place du porc",
      "Un bouillon de carcasse, dont une louche garde le laab moelleux",
      "Le kheuang lap : galanga, piment sec, échalote, ail et aubergines grillés à sec, puis pilés",
      "L'ail frit présent au départ, et des feuilles de combava",
      "Le foie et le gésier à un clic, retirés au départ",
    ],
    equipment: {
      ...laabUtensils,
      cleaver: {
        name: "Couperet ou grand couteau",
        fallback: "À défaut, faire hacher le poulet gros par le boucher.",
      },
    },
  },
  /* ===== Laab ped — duck, its skin rendered crisp ============================== */
  "laab-ped": {
    short: "au canard, à la peau croustillante",
    lead: "Le laab au canard : la chair hachée au couteau, saisie à l'ail dans sa propre graisse, assaisonnée de padaek et de riz gluant grillé, relevée de combava, et sa peau fondue jusqu'à croustiller, parsemée sur les herbes.",
    difficulty: "difficulté : facile ; de la patience pour la peau",
    story: {
      text: "La fiche de l'UNESCO nomme le canard parmi ce dont on fait le laab, avec le poulet, le porc, le poisson, les champignons et les œufs de fourmis. Au Laos, il est des tables de fête, avec les laabs de poisson, de bœuf et de dinde. En Isan, de l'autre côté du Mékong, sa chair crue est d'abord pétrie au citron vert et au mak kok, un fruit sauvage acide, puis saisie en un instant dans un bouillon de ses os. On l'y couronne souvent de sa peau, de piments et de feuilles de combava frits. Il a aussi un cousin cru, le laab de sang : du sang de canard frais, assaisonné de nuoc-mâm et allongé d'eau, versé sur un hachis de foie et d'herbes.",
      place: "Luang Prabang",
    },
    sketch: {
      caption: "laab ped et sa peau croustillante",
      imageNote:
        "assiette de laab de canard semée de lanières de peau dorée et de combava, panier de riz gluant",
    },
    ingredients: {
      meat: {
        title: "Le canard",
        items: {
          duck: {
            note: "des magrets, avec leur peau",
            prep: "la peau à part, la chair hachée au couteau",
          },
          garlic: { prep: "émincées" },
          "duck-giblets": {
            note: "foie, gésier et cœurs",
            prep: "émincés, blanchis, comme au Laos et en Isan",
          },
        },
      },
      herbs: { items: { "makrut-lime-leaf": { prep: "en fines lanières" } } },
    },
    steps: {
      "duck-skin": {
        title: "La peau",
        body: [
          "Retirer la peau des [[duck|magrets]] en glissant le couteau entre elle et la chair, puis garder la chair au frais.",
          "Tailler la peau en lanières de 5 mm.",
          "La mettre dans le wok froid, à feu moyen.",
          "La laisser fondre 12 min en remuant de temps en temps, ((jusqu'à ce qu'elle soit dorée et croustillante)).",
          "L'égoutter sur du papier absorbant ; garder 2 c. à s. de graisse dans le wok.",
        ],
        cook: { timer: { label: "12 min" } },
      },
      giblets: {
        title: "Les abats",
        body: [
          "Parer les [[duck-giblets|abats]] : retirer la peau dure du gésier.",
          "Les émincer finement.",
          "[[blanch|Les blanchir]] 3 min dans une casserole d'eau bouillante salée, puis les égoutter.",
        ],
        cook: { timer: { label: "3 min" } },
      },
      chop: {
        body: [
          "Tailler la chair des [[duck|magrets]] en lamelles.",
          "[[hand-chop|La hacher au couperet]], en tous sens, ((jusqu'à un hachis grossier et aéré)).",
        ],
      },
      cook: {
        body: [
          "Remettre le wok à feu moyen, avec sa graisse, et y faire blondir l'[[meat:garlic|ail]] 1 min.",
          "Ajouter le hachis et l'[[meat:water|eau]].",
          "Remuer 3 à 4 min en écrasant les grumeaux, ((jusqu'à ce que la viande ait perdu sa couleur rouge, pas plus : elle doit rester tendre)).",
          "Hors du feu, la laisser tiédir 5 min.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      season: {
        body: [
          "Ajouter [[padaek|le padaek]]{{lime|, le jus du citron vert}}, le [[chili-flakes|piment en flocons]]{{msg|, le glutamate}}{{duck-giblets|, les abats}}, puis mélanger.",
          "Ajouter le khao khua : il boit le jus.",
          "Goûter et rectifier d'un trait [[padaek|de padaek]], ((jusqu'à ce que le laab soit salé, acidulé, fumé)).",
          "[[birds-eye-chili|Garder les piments frais entiers : chacun les croquera à côté.]]",
        ],
      },
      herbs: {
        body: [
          "Au dernier moment, ajouter l'[[herbs:shallot|échalote]], la [[scallion|ciboule]], la [[cilantro|coriandre]], la menthe et le [[makrut-lime-leaf|combava]].",
          "{{banana-flower|Ajouter la fleur de bananier égouttée.}}",
          "Mélanger sans écraser.",
          "Parsemer de peau croustillante.",
        ],
      },
    },
    tip: "Mettre la peau dans le wok encore froid, à feu moyen, jamais vif : elle doit fondre avant de dorer. Trop chaude, elle brunit dehors et reste caoutchouteuse dedans. Le reste de la graisse se garde en bocal : elle fera sauter des légumes.",
    equipment: {
      ...laabUtensils,
      cleaver: {
        name: "Couperet ou grand couteau",
        fallback: "À défaut, un robot hachoir, par à-coups : un hachis grossier, jamais une purée.",
      },
    },
    changes: [
      "Des magrets de canard hachés au couteau, à la place du porc",
      "Leur peau, fondue jusqu'à croustiller, parsemée au dernier moment",
      "L'ail blondi dans la graisse du canard, avant la viande",
      "Des feuilles de combava, avec les herbes",
      "Le foie, le gésier et le cœur à un clic, retirés au départ",
    ],
  },
  /* ===== Laab pa — freshwater fish, cooked, with a grilled paste ================ */
  "laab-pa": {
    short: "au poisson d'eau douce",
    lead: "Le laab des rivières : du poisson haché au couteau, lié d'une pâte d'ail, d'échalotes et d'aubergines noircies, et d'un bouillon de sa peau, cuit au wok jusqu'à être sec et juteux.",
    difficulty: "difficulté : moyenne, pour le hachis au couteau et la pâte grillée",
    place: {
      label: "Luang Namtha",
      note: "la ville de la Nam Tha, dans le nord du Laos : un livre de cuisine de la ville, Food from Northern Laos (2010), donne ce laab de poisson cuit, sa pâte grillée sur la braise",
    },
    story: {
      text: "Le laab se fait aussi au poisson, et c'est du poisson frais haché, avec du poisson fermenté, de la citronnelle et du piment, que l'explorateur Étienne Aymonier décrivait déjà en 1895. Phia Sing, chef des cuisines du palais royal de Luang Prabang, en a laissé une version crue, le lap pa keng : la chair d'un barbeau hachée puis pilée au mortier, salée de padaek, sa peau hachée mêlée au laab. Cru, le laab de poisson se mange encore au Laos et en Isan ; mais le poisson d'eau douce cru y transmet la douve du foie, un parasite que l'Organisation mondiale de la santé lie au cancer des voies biliaires, et elle recommande de bien le cuire. À Luang Namtha, un livre de cuisine de la ville, Food from Northern Laos (2010), le cuit au wok, lié d'une pâte d'ail, d'échalotes et de petites aubergines noircies sur la braise, et d'un bouillon de sa peau. Aujourd'hui, le Laos élève de plus en plus de tilapia, en cages, dans le Mékong et ses affluents.",
      place: "Luang Namtha",
    },
    sketch: {
      caption: "laab pa et aubergines noircies",
      imageNote:
        "assiette de laab de poisson piquée d'herbes, aubergines rondes noircies, panier de riz gluant, concombre",
    },
    postcard: {
      alt: "La rivière Nam Tha, large et lente, s'incurve entre des berges de bambous et de hautes herbes dans la lumière dorée de fin d'après-midi ; une longue pirogue amarrée sur un banc de sable, des maisons de bois sur pilotis sous les arbres, des rizières vertes au fond de la vallée et des crêtes boisées à l'horizon",
      caption: "la Nam Tha, en fin d'après-midi",
      printed: "LUANG NAMTHA — La rivière Nam Tha",
    },
    ingredients: {
      broth: {
        title: "Le bouillon",
        note: "Avec la peau des filets : quelques cuillerées lient le laab.",
        items: {
          "fish-bones": { note: "têtes et arêtes, demandées au poissonnier" },
          lemongrass: { prep: "écrasée" },
        },
      },
      paste: {
        title: "La pâte grillée",
        note: "Noircie à sec puis pilée : le goût fumé du laab de poisson.",
        items: {
          shallot: { prep: "en chemise" },
          garlic: { prep: "en chemise" },
          "thai-eggplant": {
            note: "petites et rondes",
            prep: "coupées en deux",
            comment: "une amertume qui tient tête au piment",
            alternatives: {
              eggplant: {
                prep: "en tranches épaisses",
                comment: "plus douce, moins amère",
                rewrites: [{ from: "les aubergines", to: "les tranches d'aubergine" }],
              },
            },
          },
        },
      },
      meat: {
        title: "Le poisson",
        items: {
          tilapia: {
            note: "en filets, avec la peau",
            prep: "haché au couteau",
            alternatives: {
              "pike-perch": {
                note: "en filets, avec la peau, sans arêtes",
                comment: "une chair plus ferme, un goût plus fin",
                rewrites: [{ from: "filets de tilapia", to: "filets de sandre" }],
              },
            },
          },
        },
      },
      seasoning: {
        items: {
          padaek: {
            alternatives: {
              "fish-sauce": {
                comment: "plus net, moins profond",
                rewrites: [
                  { from: "le padaek", to: "le nuoc-mâm" },
                  { from: "de padaek", to: "de nuoc-mâm" },
                ],
              },
            },
          },
        },
      },
      herbs: {
        note: "Au dernier moment, sur le poisson tiédi : elles ne doivent pas flétrir.",
        items: { "vietnamese-coriander": { prep: "effeuillée" } },
      },
    },
    steps: {
      broth: {
        title: "Le bouillon",
        body: [
          "Retirer la peau des filets, puis garder les filets au frais.",
          "Mettre la peau{{fish-bones|, les [[fish-bones|parures]]}}, la [[lemongrass|citronnelle]] et les [[makrut-lime-leaf|feuilles de combava]] dans une casserole avec l'[[broth:water|eau]].",
          "Porter à frémissement, puis laisser [[simmer|frémir]] 15 min en [[skim|écumant]].",
          "Filtrer le bouillon.",
          "Garder la peau et la hacher : elle ira dans le laab.",
        ],
        cook: { timer: { label: "15 min" } },
      },
      paste: {
        title: "La pâte grillée",
        body: [
          "Mettre dans le wok bien chaud, sans matière grasse, le [[galangal|galanga]], les [[paste:shallot|échalotes]] et l'[[paste:garlic|ail]] dans leur peau, et [[thai-eggplant|les aubergines]].",
          "[[dry-toast|Les faire griller]] 10 min en les retournant, ((jusqu'à ce que leur peau noircisse et que leur chair soit tendre)).",
          "Peler les échalotes et l'ail.",
          "[[pound|Piler]] le tout au mortier, [[thai-eggplant|les aubergines]] avec leur peau, ((jusqu'à une pâte noire)).",
        ],
        cook: { timer: { label: "10 min" } },
      },
      chop: {
        body: [
          "Couper les [[tilapia|filets de tilapia]] en morceaux.",
          "[[hand-chop|Les hacher au couperet]], en tous sens, en repliant sans cesse le hachis sur lui-même, ((jusqu'à un hachis grossier et aéré)).",
        ],
      },
      cook: {
        body: [
          "Mêler le poisson haché, la pâte grillée, la peau hachée et 5 c. à s. de bouillon.",
          "Étaler ce mélange dans le wok sec, à feu moyen.",
          "Remuer 5 à 6 min en l'écrasant à la spatule, ((jusqu'à ce que le poisson soit blanc et opaque dans toute son épaisseur : le laab doit être sec, mais juteux)).",
          "Hors du feu, le laisser tiédir 5 min.",
        ],
        cook: { timer: { label: "6 min" } },
      },
      season: {
        body: [
          "Ajouter [[padaek|le padaek]]{{lime|, le jus du citron vert}} et 4 c. à s. de bouillon.",
          "Ajouter le khao khua : il boit le jus.",
          "Goûter et rectifier d'un trait [[padaek|de padaek]], ((jusqu'à ce que le laab soit salé, fumé, grillé)).",
          "[[birds-eye-chili|Garder les piments frais entiers : chacun les croquera à côté.]]",
        ],
      },
      herbs: {
        body: [
          "Au dernier moment, ajouter la [[scallion|ciboule]], la [[cilantro|coriandre]] et la menthe.",
          "{{vietnamese-coriander|Ajouter la [[vietnamese-coriander|coriandre vietnamienne]].}}",
          "{{garlic|Parsemer d'ail frit.}}",
          "Mélanger sans écraser.",
        ],
      },
    },
    tip: "Hacher le poisson au couperet en le repliant sans cesse sur lui-même : un hachis grossier et aéré, que le wok cuit en quelques minutes. Le cuire jusqu'à ce qu'il soit blanc à cœur, sans rien de translucide.",
    equipment: {
      ...laabUtensils,
      cleaver: {
        name: "Couperet",
        fallback: "À défaut, un grand couteau bien aiguisé.",
      },
    },
    changes: [
      "Du poisson d'eau douce haché au couteau, grossier et aéré, à la place du porc",
      "Une pâte d'ail, d'échalotes, de galanga et de petites aubergines noircies à sec, puis pilées",
      "Un bouillon de sa peau, à la citronnelle et au combava, dont quelques cuillerées lient le laab",
      "Cuit au wok jusqu'à être sec mais juteux",
      "De la coriandre vietnamienne avec les herbes ; ni piment sec, ni couenne, ni foie",
    ],
  },
  /* ===== Laab tao hu — fried tofu, vegan ======================================== */
  "laab-tao-hu": {
    short: "au tofu frit, végan",
    lead: "Une version végétarienne du laab : du tofu frit jusqu'à dorer puis haché au couteau, salé de sauce soja, parfumé de riz gluant grillé et d'herbes fraîches.",
    difficulty: "difficulté : facile, une fois le tofu frit",
    place: {
      label: "Luang Prabang",
      note: "la ville de l'ancien palais royal : une de ses écoles de cuisine présente le laab de tofu comme sa version végétarienne du plat national, aux herbes fraîches, aux germes de soja et au citron vert",
    },
    story: {
      text: "Le laab ne se fait pas qu'à la viande ou au poisson : la fiche de l'UNESCO, qui l'a inscrit en 2026, compte les champignons parmi ce qu'on y prépare. Le laab de tofu, laab tao hu, en est une version végétarienne. En 2010, un livre de cuisine de Luang Namtha, Food from Northern Laos, en donne la recette : du tofu ferme frit jusqu'à dorer, puis haché gros au couteau. Sans padaek ni nuoc-mâm, c'est la sauce soja claire qui le sale, comme elle les remplace dans les plats végétariens au Laos. Il se mange comme les autres laabs, avec du riz gluant et des légumes crus.",
      place: "Luang Prabang",
    },
    sketch: {
      caption: "laab tao hu et panier de riz gluant",
      imageNote:
        "assiette de laab de tofu piquée d'herbes, panier de riz gluant, concombre et haricots kilomètre",
    },
    ingredients: {
      meat: {
        title: "Le tofu",
        items: {
          tofu: { note: "ferme", prep: "en cubes de 3 cm" },
          "neutral-oil": { prep: "pour la friture" },
          water: { prep: "pour le jus" },
        },
      },
      garlic: {
        title: "L'ail",
        note: "Blondi dans l'huile du tofu, il parfume le jus qui mouille le laab.",
      },
      herbs: { note: "Au dernier moment, sur le tofu tiédi : elles ne doivent pas flétrir." },
    },
    steps: {
      fry: {
        title: "Le tofu frit",
        body: [
          "Égoutter le [[tofu|tofu]] et bien le sécher dans un torchon propre.",
          "Le couper en cubes de 3 cm.",
          "Faire chauffer l'[[neutral-oil|huile]] dans le wok, à feu moyen-vif.",
          "Y faire frire les cubes en deux fournées, 4 à 5 min chacune, en les retournant, ((jusqu'à ce qu'ils soient dorés de toutes parts)).",
          "Les égoutter sur du papier absorbant et les laisser tiédir ; garder l'huile dans le wok.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      chop: {
        body: [
          "Sur la planche, [[hand-chop|hacher les cubes de tofu au couperet]], en tous sens, ((jusqu'à un hachis grossier et aéré, aux grains gros comme une lentille, jamais une purée)).",
          "Le mettre dans un saladier.",
        ],
      },
      juice: {
        title: "Le jus du wok",
        body: [
          "Ne laisser que 2 c. à s. de l'huile du tofu dans le wok, à feu moyen.",
          "{{garlic|Y faire blondir l'[[garlic:garlic|ail]] 1 min, à peine doré.}}",
          "Verser l'[[meat:water|eau]] et 1 c. à s. de sauce soja.",
          "Laisser frémir 1 min, puis retirer du feu.",
        ],
        cook: { timer: { label: "2 min" } },
      },
      season: {
        body: [
          "Sur le tofu haché, ajouter 2 c. à s. de sauce soja{{lime|, le jus du citron vert}}, le [[chili-flakes|piment en flocons]]{{msg|, le glutamate}}.",
          "Verser le jus du wok{{garlic| et son ail}} peu à peu, ((jusqu'à ce que le tofu soit moelleux, sans baigner)).",
          "Ajouter le khao khua et mélanger à la main : il boit le jus.",
          "Goûter et rectifier d'un trait de sauce soja, ((jusqu'à ce que le laab soit salé, acidulé, grillé)).",
          "[[birds-eye-chili|Garder les piments frais entiers : chacun les croquera à côté.]]",
        ],
      },
      herbs: {
        body: [
          "Au dernier moment, ajouter l'[[herbs:shallot|échalote]], la [[scallion|ciboule]], la [[cilantro|coriandre]] et la menthe.",
          "{{banana-flower|Ajouter la fleur de bananier égouttée.}}",
          "Mélanger sans écraser.",
        ],
      },
    },
    tip: "Bien sécher le tofu avant de le frire : il dore sans éclabousser, et sa croûte garde son croquant une fois hachée. Le hacher grossier et aéré, jamais en purée : c'est ce grain qui en fait un laab.",
    equipment: {
      steamer: laabUtensils.steamer,
      krok: laabUtensils.krok,
      wok: laabUtensils.wok,
      cleaver: { name: "Couperet", fallback: "À défaut, un grand couteau." },
    },
    changes: [
      "Du tofu ferme, frit jusqu'à dorer puis haché au couteau, à la place du porc",
      "La sauce soja claire à la place du padaek : ni viande ni poisson",
      "Un jus d'ail blondi dans l'huile du tofu, qui garde le laab moelleux",
      "Ni couenne ni foie",
    ],
  },
  /* ===== Laab ngua — beef, raw by default, cooked at a click ==================== */
  "laab-ngua": {
    short: "au bœuf",
    lead: "Le laab des noces lao : du bœuf cru haché au couteau, comme un tartare, relevé de padaek, de citron vert et de riz gluant grillé — ou saisi au wok, pour qui le préfère cuit.",
    place: {
      label: "Luang Namtha",
      note: "dans le nord du Laos, au bord de la Nam Tha : les recettes de Food from Northern Laos (2010) y ont été relevées auprès de cuisinières lao, dont ce laab de bœuf, cru ou cuit",
    },
    story: {
      text: "Dans les campagnes lao, le bœuf est la viande des grandes occasions, des mariages surtout : c'est lui qu'on hache pour le laab du Nouvel An et des baci. Le laab se mangeait autrefois cru, comme un tartare ; il est aujourd'hui plus souvent cuit, mais celui de bœuf se sert encore des deux façons, et cru il devient le laab dip. Sa marque est l'amertume : on y mêle, selon son goût, de la bile de bœuf et du phia, le contenu de l'estomac, bouillis. En Isan, où la bile va aux plats de bœuf cru, on dit que son amertume chasse l'odeur de la viande, et que plus c'est amer, meilleur c'est. À Luang Namtha, dans le nord du Laos, c'est le seul laab qu'on relève de citron vert.",
      place: "Luang Namtha",
    },
    sketch: {
      caption: "laab de bœuf et panier de riz gluant",
      imageNote: "laab de bœuf cru, herbes et piments entiers à côté, panier de riz gluant",
    },
    postcard: {
      alt: "Luang Namtha vue d'une hauteur, dans la lumière du matin : une large rue de terre bordée d'arbres file entre des maisons de bois et des maisons blanchies à la chaux, la flèche dorée d'un temple parmi les toits, quelques passants et un cycliste au loin ; derrière, les rizières de la vallée où serpente la Nam Tha, et des montagnes boisées",
      caption: "Luang Namtha, au matin",
      printed: "LUANG NAMTHA — Vue générale",
    },
    ingredients: {
      meat: {
        title: "Le bœuf",
        note: "Cru par défaut, comme le laab dip ; avec l'eau, il se cuit au wok.",
        items: {
          beef: { note: "du filet, très frais, de boucherie", prep: "haché au couteau" },
          water: { prep: "pour le cuire" },
          "beef-tripe": {
            note: "déjà cuites : gras-double ou feuillet",
            prep: "en lanières, comme au Laos",
          },
          "beef-liver": { prep: "en fines lamelles, blanchi, comme au Laos" },
        },
      },
      herbs: { note: "Au dernier moment : elles ne doivent pas flétrir." },
    },
    steps: {
      tripe: {
        title: "Les tripes",
        body: [
          "Plonger les [[beef-tripe|tripes]] 5 min dans une casserole d'eau bouillante salée.",
          "Les égoutter et les laisser tiédir.",
          "Les tailler en fines lanières.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      liver: {
        body: "Plonger le [[beef-liver|foie]] 1 min dans l'eau bouillante, juste le temps qu'il raffermisse, puis l'égoutter.",
        cook: { timer: { label: "1 min" } },
      },
      chop: {
        body: [
          "Tailler le [[beef|bœuf]] en lamelles.",
          "[[hand-chop|Le hacher au couperet]], en tous sens, ((jusqu'à un hachis grossier et aéré)).",
          "Le garder au frais jusqu'au dernier moment.",
        ],
      },
      cook: {
        body: [
          "Mettre le hachis dans le wok sec avec l'[[meat:water|eau]], à feu moyen.",
          "Remuer 4 à 5 min en écrasant les grumeaux à la spatule, ((jusqu'à ce que la viande ait perdu sa couleur rouge, pas plus : elle doit rester tendre)).",
          "Hors du feu, la laisser tiédir 5 min.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      season: {
        body: [
          "Dans un saladier, ajouter au hachis [[padaek|le padaek]]{{lime|, le jus du citron vert}}, le [[chili-flakes|piment en flocons]]{{msg|, le glutamate}}{{beef-tripe|, les lanières de tripes}}{{beef-liver|, le foie}}, puis mélanger.",
          "Ajouter le khao khua : il boit le jus.",
          "Goûter et rectifier d'un trait [[padaek|de padaek]]{{lime| ou de citron vert}}, ((jusqu'à ce que le laab soit salé, acidulé, fumé)).",
          "[[birds-eye-chili|Garder les piments frais entiers : chacun les croquera à côté.]]",
        ],
      },
      serve: {
        body: [
          "Servir le laab aussitôt{{water|, tiède ou à température ambiante}}.",
          "Poser à côté le riz gluant dans son panier, le chou, le concombre et [[yardlong-bean|les haricots kilomètre]]{{culantro|, et les feuilles de [[culantro|coriandre longue]]}}.",
          "À table, prendre une pincée de riz et la rouler en boulette au creux de la main.",
          "Pincer le laab avec la boulette ; une feuille de chou sert de cuillère.",
        ],
      },
    },
    tip: "Cru, prendre du filet, très frais, chez un boucher ; cuit, un rumsteck suffit, jamais un morceau gras. Le hacher de préférence soi-même au couteau : c'est ce qui garde le laab aéré.",
    equipment: {
      ...laabUtensils,
      cleaver: {
        name: "Couperet ou grand couteau",
        fallback: "À défaut, faire hacher le bœuf gros par le boucher.",
      },
    },
    changes: [
      "Du bœuf haché au couteau, à la place du porc",
      "Servi cru, comme un tartare — ou cuit au wok, d'un clic sur l'eau",
      "Les tripes et le foie à un clic, retirés au départ",
    ],
  },
} satisfies RecipePageTexts;
