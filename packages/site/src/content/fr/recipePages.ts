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
            alternatives: { "chili-flakes": { label: "Plus relevé", comment: "la dose du Laos" } },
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
                    from: "Garde les piments frais entiers : chacun les croquera à côté.",
                    to: "Émince les piments frais et mélange-les au laab.",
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
        body: "La veille, couvre le [[rice:sticky-rice|riz gluant]] d'eau froide et laisse-le tremper toute la nuit, 4 h au moins. Égoutte-le, étale-le dans le [[sticky-rice-steamer|panier à riz gluant]] posé sur sa marmite d'eau bouillante, couvre et cuis 25 min à la vapeur, en retournant le riz d'un bloc à mi-cuisson. Garde-le dans son panier, sous un linge.",
        cook: { timer: { label: "25 min" } },
      },
      "khao-khua": {
        title: "Le khao khua",
        body: "[[dry-toast|Fais griller à sec]] le [[khao-khua:sticky-rice|riz gluant cru]] dans le wok, à feu moyen, en remuant sans arrêt, 8 à 10 min : il doit dorer jusqu'au brun noisette et sentir le pop-corn. Laisse-le tiédir, puis [[pound|pile-le]] au mortier en poudre grossière, comme du sable.",
        cook: { timer: { label: "10 min" } },
      },
      skin: {
        title: "La couenne",
        body: "Fais bouillir la [[pork-skin|couenne]] 30 min dans une casserole d'eau salée, jusqu'à ce qu'elle se laisse percer sans résister. Égoutte-la, laisse-la refroidir, puis taille-la en fines lanières.",
        cook: { timer: { label: "30 min" } },
      },
      liver: {
        title: "Le foie",
        body: "Plonge le [[pork-liver|foie]] 1 min dans l'eau bouillante, juste le temps qu'il raffermisse, puis égoutte-le.",
        cook: { timer: { label: "1 min" } },
      },
      garlic: {
        title: "L'ail frit",
        body: "Fais dorer l'[[garlic:garlic|ail]] dans l'[[neutral-oil|huile]] à feu doux, 3 min, jusqu'à ce qu'il soit blond et croustillant. Égoutte-le sur du papier absorbant.",
        cook: { timer: { label: "3 min" } },
      },
      chop: {
        title: "Le hachis",
        body: "Taille le [[pork|porc]] en lamelles, puis hache-le au couperet, en tous sens, jusqu'à un hachis grossier et aéré — ou demande-le haché gros à ton boucher.",
      },
      cook: {
        title: "La cuisson",
        body: "Mets le hachis dans le wok sec avec l'[[meat:water|eau]], à feu moyen. Remue en écrasant les grumeaux à la spatule, 4 à 5 min, jusqu'à ce que la viande ait perdu sa couleur rosée — pas plus : elle doit rester tendre. Hors du feu, laisse-la tiédir 5 min.",
        cook: { timer: { label: "5 min" } },
      },
      season: {
        title: "L'assaisonnement",
        body: "Ajoute [[padaek|le padaek]]{{lime|, le jus du citron vert}}, le [[chili-flakes|piment en flocons]]{{msg|, le glutamate}}{{pork-skin|, les lanières de couenne}}{{pork-liver|, le foie}}, puis mélange. Ajoute le khao khua : il boit le jus. Goûte — le laab doit être salé, acidulé, fumé — et rectifie d'un trait [[padaek|de padaek]]. [[birds-eye-chili|Garde les piments frais entiers : chacun les croquera à côté.]]",
      },
      herbs: {
        title: "Les herbes",
        body: "Au dernier moment, ajoute l'[[herbs:shallot|échalote]], la [[scallion|ciboule]], la [[cilantro|coriandre]] et la menthe{{banana-flower|, puis la fleur de bananier égouttée}}{{garlic|, et parsème d'ail frit}}. Mélange sans écraser.",
      },
      serve: {
        title: "Le service",
        body: "Sers le laab tiède ou à température ambiante, avec le riz gluant dans son panier, le chou, le concombre et [[yardlong-bean|les haricots kilomètre]]{{culantro|, et les feuilles de [[culantro|coriandre longue]]}}. Prends une pincée de riz, roule-la dans ta paume en boulette et pince le laab avec ; une feuille de chou sert de cuillère.",
      },
    },
    tip: "Grille le riz jusqu'au brun noisette, jamais plus pâle : c'est lui qui donne au laab son parfum de pop-corn. Pilé gros, il crisse sous la dent ; fais-en un bocal d'avance, il se garde plusieurs semaines au sec.",
    equipment: {
      steamer: {
        name: "Panier à riz gluant et sa marmite",
        fallback: "Si tu n'en as pas, un cuit-vapeur tapissé d'un linge humide.",
      },
      krok: {
        name: "Mortier et pilon",
        fallback: "Si tu n'en as pas, un moulin à café, par à-coups.",
      },
      wok: { name: "Wok", fallback: "Si tu n'en as pas, une grande poêle." },
      cleaver: {
        name: "Couperet ou grand couteau",
        fallback: "Si tu n'en as pas, demande à ton boucher de hacher le porc gros.",
      },
      saucepan: { name: "Casserole" },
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
                    from: "ajoute le piment sec pour les 2 dernières minutes",
                    to: "ajoute les piments secs pour les 2 dernières minutes",
                  },
                ],
              },
              "espelette-pepper": {
                label: "Plus doux",
                comment: "pilé sans être grillé",
                rewrites: [
                  {
                    from: "ajoute le piment sec pour les 2 dernières minutes",
                    to: "le piment d'Espelette, lui, ira directement au mortier",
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
        body: "Mets la [[chicken-carcass|carcasse]]{{chicken-giblets| et les abats}} dans une casserole avec l'[[broth:water|eau]], porte à frémissement et laisse [[simmer|frémir]] 20 min en [[skim|écumant]]. Garde le bouillon{{chicken-giblets|, et émince finement le foie et le gésier}}.",
        cook: { timer: { label: "20 min" } },
      },
      paste: {
        title: "Le kheuang lap",
        body: "Dans le wok bien chaud, sans matière grasse, [[dry-toast|fais griller]] le [[galangal|galanga]], les [[paste:shallot|échalotes]] et l'[[paste:garlic|ail]] dans leur peau et [[thai-eggplant|les aubergines]], 10 min, en les retournant, jusqu'à ce qu'ils noircissent par endroits et embaument ; [[dried-red-chili|ajoute le piment sec pour les 2 dernières minutes]]. Pèle l'échalote et l'ail, puis [[pound|pile]] le tout au mortier en pâte grossière.",
        cook: { timer: { label: "10 min" } },
      },
      chop: {
        body: "Taille le [[chicken|poulet]] en lamelles, puis hache-le au couperet, en tous sens, jusqu'à un hachis grossier et aéré.",
      },
      cook: {
        body: "Mets le hachis dans le wok avec 100 ml de bouillon, à feu moyen. Remue en écrasant les grumeaux, 4 à 5 min, jusqu'à ce qu'il blanchisse. Hors du feu, laisse-le tiédir 5 min.",
        cook: { timer: { label: "5 min" } },
      },
      season: {
        body: "Ajoute le kheuang lap, [[padaek|le padaek]]{{lime|, le jus du citron vert}}{{msg|, le glutamate}}{{chicken-giblets|, les abats émincés}} et 4 c. à s. de bouillon, puis mélange. Ajoute le khao khua : il boit le jus. Goûte et rectifie d'un trait [[padaek|de padaek]]. [[birds-eye-chili|Garde les piments frais entiers : chacun les croquera à côté.]]",
      },
      herbs: {
        body: "Au dernier moment, ajoute l'[[herbs:shallot|échalote]], la [[scallion|ciboule]], la [[cilantro|coriandre]], la menthe et le [[makrut-lime-leaf|combava]]{{banana-flower|, puis la fleur de bananier égouttée}}{{garlic|, et parsème d'ail frit}}. Mélange sans écraser.",
      },
    },
    changes: [
      "Des cuisses de poulet hachées au couteau, à la place du porc",
      "Un bouillon de carcasse, dont une louche garde le laab moelleux",
      "Le kheuang lap : galanga, piment sec, échalote, ail et aubergines grillés à sec, puis pilés",
      "L'ail frit présent au départ, et des feuilles de combava",
      "Le foie et le gésier à un clic, retirés au départ",
    ],
  },
} satisfies RecipePageTexts;
