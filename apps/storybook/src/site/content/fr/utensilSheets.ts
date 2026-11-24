import type { UtensilSheetTexts } from "../utensilSheetTexts";

/** The utensil sheets in French — the journal's own words, by sheet id. */
export const utensilSheets = {
  "sticky-rice-steamer": {
    name: "Panier à riz gluant",
    of: "un panier à riz gluant",
    categoryLabel: "Cuisson vapeur",
    region: "Laos, Isan",
    lede: "Le panier conique et sa marmite. Le riz gluant cuit dans la vapeur, sans jamais toucher l'eau.",
    peek: {
      fallback: "un panier vapeur tapissé d'un linge humide",
      where: "épiceries asiatiques, souvent en kit avec la marmite",
    },
    names: [
      { gloss: "le panier conique" },
      { gloss: "la marmite à vapeur" },
      { gloss: "le panier à couvercle où l'on sert le riz" },
      { gloss: "le même panier de service, en Isan" },
    ],
    history:
      "Le riz gluant est l'aliment de base du Laos et de l'Isan, le nord-est de la Thaïlande. On le trempe, puis on le cuit à la vapeur dans un cône de bambou tressé posé sur une marmite à col étroit. La vapeur traverse le riz sans que l'eau le touche : les grains restent entiers et collent sans devenir pâteux. Une fois cuit, il passe dans un petit panier à couvercle, où chacun le prend à la main.",
    areas: { grown: { label: "Usage quotidien : Laos, Isan" } },
    materials:
      "Le huad est en bambou tressé serré. Le mo nueng est une marmite en aluminium, dont le col reçoit la pointe du cône.",
    steps: [
      "Fais tremper le riz gluant une nuit, quatre heures au minimum.",
      "Verse 5 cm d'eau dans la marmite et porte à gros bouillons. L'eau ne doit jamais toucher le riz.",
      "Égoutte le riz dans le panier mouillé, couvre-le d'un linge et laisse cuire 15 minutes.",
      "Retourne le bloc de riz d'un coup de poignet dans le panier, puis compte encore 5 à 10 minutes.",
      "Étale-le sur un plateau en bois, évente-le pour chasser la vapeur, puis range-le dans le tip khao.",
    ],
    care: {
      before:
        "Fais tremper un panier neuf plusieurs heures, une nuit si possible, pour lui ôter son goût de bambou. Mouille-le avant chaque cuisson.",
      after: "Gratte le riz collé, puis rince à l'eau claire, sans savon.",
      store:
        "Laisse-le sécher complètement, au soleil si possible, avant de le ranger au sec. Humide, il moisit.",
    },
    fallback:
      "Si tu n'en as pas, prends un panier vapeur ou une passoire fine tapissée d'un linge humide, sur une casserole couverte. Retourne le riz à mi-cuisson de la même façon.",
    record: {
      provenance: "marché Phosy, Luang Prabang",
      materials: "bambou tressé, aluminium",
      acquired: "3 novembre 2024, 45 000 kips",
      state: "bambou bruni par la vapeur, une maille relâchée au bord",
    },
    sketch: {
      alt: "Croquis annoté du huad posé dans le col de sa marmite. Notes manuscrites : un linge humide ; huad : bambou tressé serré ; col étroit : le cône s'y cale ; mo nueng : aluminium ; eau : 5 cm, jamais au contact du riz ; hauteur ≈ 28 cm. Marché Phosy, Luang Prabang, novembre 2024.",
    },
    buy: {
      where: "Épiceries asiatiques, au rayon ustensiles, souvent en kit avec la marmite.",
      offers: [
        { product: "Kit huad et marmite en aluminium, Ø 28 cm", details: "Expédié sous 48 h" },
        {
          product: "Huad seul, bambou tressé, 28 cm",
          details: "Retrait en boutique ou livraison sous 24 h",
          note: "prends-en deux, ils s'usent",
        },
        { product: "Tip khao, panier de service à couvercle", details: "Expédié sous 48 h" },
      ],
    },
    recipes: { "larb-kai": { role: "Le riz gluant qui l'accompagne, pris à la main." } },
  },
  molcajete: {
    name: "Molcajete",
    of: "un molcajete",
    categoryLabel: "Mortier",
    region: "Mexique",
    lede: "Le mortier de pierre volcanique. Trois pieds, un pilon de la même pierre, et des salsas qui gardent leur mâche.",
    peek: {
      fallback: "un mortier en granit, ou un mixeur par à-coups",
      where: "épiceries mexicaines, boutiques d'ustensiles",
    },
    names: [
      { gloss: "le mortier" },
      { gloss: "le pilon, du nahuatl texolotl" },
      { gloss: "de molli, la sauce, et caxitl, le bol" },
    ],
    history:
      "Le molcajete vient de Mésoamérique, où les Aztèques et les Mayas s'en servaient déjà. Son nom vient du nahuatl molcaxitl, le bol à sauce. Le vrai est taillé dans un seul bloc de basalte poreux, pilon compris. On y prépare toujours salsas et guacamole, et sa pierre garde si bien la chaleur qu'on y sert des plats brûlants.",
    areas: { origin: { label: "Origine : Mésoamérique, du centre du Mexique au Guatemala" } },
    materials:
      "Basalte vésiculé, taillé d'un seul bloc. Méfie-toi des imitations en béton mêlé de grains volcaniques.",
    steps: [
      "Pose le molcajete sur un torchon plié, il ne glissera pas.",
      "Écrase d'abord l'ail avec le gros sel, en roulant le tejolote contre les parois.",
      "Ajoute les piments grillés, puis les tomates, une poignée à la fois.",
      "Broie en cercles, sans taper : tu veux une sauce grenue, pas une purée.",
      "Sers dans le molcajete, il garde la sauce à bonne température.",
    ],
    care: {
      before:
        "Culotte-le avant le premier usage : broie du riz blanc cru, rince, et recommence jusqu'à ce que le riz ne grisaille plus. Finis par une pâte d'ail.",
      after:
        "Rince à l'eau chaude avec une brosse dure, sans savon de préférence : la pierre poreuse garde les odeurs.",
      store: "Laisse-le sécher à l'air libre avant de le ranger.",
    },
    fallback:
      "Si tu n'en as pas, prends un mortier en granit, ou un mixeur par à-coups. La sauce sera plus lisse.",
    record: {
      provenance: "marché de Cholula, Puebla",
      materials: "basalte noir taillé d'un bloc",
      acquired: "17 janvier 2025, 650 pesos",
      state: "culotté au riz trois fois, plus un grain de sable",
    },
    sketch: {
      alt: "Croquis annoté du molcajete et de son pilon posé sur le bord. Notes manuscrites : tejolote ; basalte poreux, d'un seul bloc ; trois pieds ; culotté au riz, avant le premier usage ; Ø ≈ 20 cm. Marché de Cholula, Puebla.",
    },
    buy: {
      where:
        "Épiceries mexicaines et boutiques d'ustensiles. Vérifie que la pierre est taillée d'un seul bloc.",
      offers: [
        {
          product: "Molcajete en basalte, Ø 20 cm, avec tejolote",
          details: "Pierre brute, à culotter",
        },
        {
          product: "Petit molcajete de service, Ø 15 cm",
          details: "Expédié sous 48 h",
          note: "pour servir la salsa",
        },
      ],
    },
    recipes: { "mole-poblano": { role: "Pour broyer les épices grillées, une à une." } },
  },
  tagine: {
    name: "Tajine",
    of: "un tajine",
    categoryLabel: "Mijotage",
    region: "Maroc",
    lede: "Le plat de terre au couvercle conique. Il mijote à feu doux, et la vapeur retombe sur la viande.",
    peek: {
      fallback: "une cocotte en fonte, à feu très doux",
      where: "épiceries orientales, magasins d'ustensiles",
    },
    names: [
      { gloss: "l'ustensile et le plat qu'on y cuit" },
      { gloss: "le brasero de terre où il mijote" },
      { gloss: "la poêle, son ancêtre possible" },
    ],
    history:
      "Le mot vient de l'arabe ṭajin, peut-être du grec tágēnon, la poêle. Au Maroc, le tajine désigne à la fois l'ustensile et le plat qu'on y cuit. Son couvercle conique condense la vapeur et la renvoie vers le fond : la viande braise presque sans eau. On le pose traditionnellement sur un kanoun, un brasero de terre garni de braises.",
    areas: { grown: { label: "Usage quotidien : Maroc, Algérie" } },
    materials:
      "Terre cuite, brute ou vernissée. Un tajine de cuisson est épais et sobre ; les tajines peints sont souvent faits pour servir.",
    steps: [
      "Huile le fond et tapisse-le d'oignons émincés : ils protègent la viande.",
      "Pose la viande et les épices, avec un fond d'eau seulement.",
      "Mets le tajine sur un diffuseur, à feu doux, et ferme le couvercle.",
      "Laisse mijoter sans soulever le couvercle trop souvent : la vapeur fait le travail.",
      "Sers dans le tajine, à même la table.",
    ],
    care: {
      before:
        "Culotte un tajine neuf : trempe-le au moins une heure, frotte l'intérieur d'huile d'olive, passe-le au four doux et laisse-le refroidir dedans.",
      after:
        "Lave à l'eau chaude, sans détergent fort. Jamais d'eau froide sur un tajine chaud, ni de tajine froid sur un feu vif.",
      store: "Laisse-le sécher complètement avant de le ranger, couvercle posé.",
    },
    fallback:
      "Si tu n'en as pas, prends une cocotte en fonte à couvercle lourd, à feu très doux. Mets moins d'eau que d'habitude.",
    record: {
      provenance: "quartier des potiers d'Aïn Nokbi, Fès",
      materials: "terre cuite vernissée",
      acquired: "6 juin 2024, 120 dirhams",
      state: "fond noirci par les braises, couvercle intact",
    },
    sketch: {
      alt: "Croquis annoté du tajine, plat et couvercle conique. Notes manuscrites : couvercle conique en terre cuite ; la vapeur retombe ; sur diffuseur ; jamais d'eau froide ; Ø ≈ 30 cm. Quartier des potiers d'Aïn Nokbi, Fès.",
    },
    buy: {
      where:
        "Épiceries orientales et magasins d'ustensiles. Pour cuire, choisis un tajine de cuisson, pas un tajine décoratif.",
      offers: [
        {
          product: "Tajine de cuisson en terre cuite, Ø 30 cm",
          details: "Expédié sous 48 h, emballage renforcé",
        },
        {
          product: "Diffuseur de chaleur en fonte, Ø 21 cm",
          details: "Gaz et plaques électriques",
          note: "indispensable",
        },
      ],
    },
    recipes: {
      "mrouzia-tagine": { role: "Pour mijoter longuement l'agneau au miel et au ras el hanout." },
    },
  },
  krok: {
    name: "Krok",
    of: "un krok",
    categoryLabel: "Mortier",
    region: "Isan, Laos",
    lede: "Le mortier de terre et son pilon de bois. On n'y broie pas, on meurtrit : c'est l'outil du som tam.",
    peek: {
      fallback: "un saladier solide et un rouleau à pâtisserie",
      where: "épiceries asiatiques bien fournies",
    },
    names: [
      { gloss: "le mortier de terre" },
      { gloss: "le pilon de bois" },
      { gloss: "le bruit du pilon dans la terre" },
    ],
    history:
      "Le mortier de terre à pilon de bois est un vieil ustensile du nord-est de la Thaïlande et du Laos. Il sert d'abord au som tam, la salade de papaye verte pilée, née chez les Lao. Plus léger que le mortier de granit, il meurtrit les légumes sans les réduire en purée. Les Thaïs appellent son bruit « pok pok ».",
    areas: { grown: { label: "Usage quotidien : Isan, Laos" } },
    materials:
      "Terre cuite brute, cuite une seule fois à température modérée, donc fragile. Pilon en bois dur.",
    steps: [
      "Pile d'abord l'ail et les piments.",
      "Ajoute les haricots kilomètre et les tomates, écrase-les à peine.",
      "Verse la papaye râpée, le citron vert, le sucre de palme et la sauce de poisson.",
      "Frappe d'une main et retourne de l'autre avec une cuillère, au rythme du pilon.",
      "Goûte et rectifie : acide, salé, sucré, piquant.",
    ],
    care: {
      before: "Rince-le à l'eau tiède avant le premier usage.",
      after: "Rince à l'eau tiède, sans savon : la terre poreuse en prendrait l'odeur.",
      store:
        "Laisse sécher complètement, pilon compris, sinon le bois moisit. Évite les chocs, la terre se fend vite.",
    },
    fallback:
      "Si tu n'en as pas, prends un saladier solide et le bout d'un rouleau à pâtisserie. Frappe doucement : tu veux meurtrir, pas broyer.",
    record: {
      provenance: "marché de nuit, Khon Kaen",
      materials: "terre cuite brute, pilon en bois",
      acquired: "20 novembre 2024, 250 bahts",
      state: "un éclat au bord, sinon intact",
    },
    sketch: {
      alt: "Croquis rapide à la plume rehaussé de lavis : le krok, mortier de terre cuite sur son pied, le pilon en bois et une cuillère dressés dedans sur de la papaye râpée et un piment. Notes manuscrites : pilon en bois dur ; meurtrir, pas broyer ; terre cuite brute ; Ø ≈ 25 cm. Khon Kaen, nov. 2024.",
    },
    buy: {
      where:
        "Épiceries asiatiques bien fournies et boutiques d'ustensiles. Le transport est risqué : vérifie l'emballage.",
      offers: [
        {
          product: "Krok en terre cuite et pilon en bois, Ø 25 cm",
          details: "Expédié sous 48 h, emballage renforcé",
        },
        {
          product: "Pilon en bois de rechange, 30 cm",
          details: "Retrait en boutique ou livraison sous 24 h",
        },
      ],
    },
    recipes: { "som-tam": { role: "Pour piler la papaye sans la réduire en purée." } },
  },
  couscoussier: {
    name: "Couscoussier",
    of: "un couscoussier",
    categoryLabel: "Cuisson vapeur",
    region: "Maghreb",
    lede: "La marmite et son panier percé. Le bouillon cuit en bas, la semoule gonfle en haut, dans sa vapeur.",
    peek: {
      fallback: "une passoire métallique sur un faitout",
      where: "épiceries orientales, magasins d'ustensiles",
    },
    names: [{ gloss: "le panier percé du haut" }, {}, { gloss: "la marmite et son panier" }],
    history:
      "Le couscous est inscrit depuis 2020 au patrimoine immatériel de l'Unesco, au nom de l'Algérie, de la Mauritanie, du Maroc et de la Tunisie. Des ustensiles proches du couscoussier ont été retrouvés à Tiaret, en Algérie, datés du IXe siècle. Les premières recettes écrites de couscous figurent dans des livres de cuisine arabes du XIIIe siècle. Le couscoussier, autrefois en terre cuite percée, se fait aujourd'hui en aluminium ou en inox.",
    areas: { grown: { label: "Usage quotidien : Maghreb, Mauritanie" } },
    materials:
      "Aluminium ou inox aujourd'hui, terre cuite autrefois. Deux pièces : la marmite et le panier percé qui s'y emboîte.",
    steps: [
      "Mouille la semoule d'eau salée, roule-la entre tes paumes, puis huile-la.",
      "Lute la jointure entre marmite et panier avec une bande de tissu enduite de pâte, pour que la vapeur ne fuie pas.",
      "Verse la semoule dans le panier sans tasser, sur le bouillon frémissant. Compte 15 à 20 minutes une fois que la vapeur la traverse.",
      "Renverse-la dans un grand plat, arrose-la d'eau et égrène-la du bout des doigts.",
      "Recommence deux fois. Au dernier passage, ajoute le beurre.",
    ],
    care: {
      before: "Lave un couscoussier neuf à l'eau chaude savonneuse et rince bien.",
      after:
        "Débouche les trous du panier avec une brosse. Pas de tampon métallique sur l'aluminium.",
      store: "Range-le bien sec, le panier dans la marmite.",
    },
    fallback:
      "Si tu n'en as pas, pose une passoire métallique sur un faitout et lute la jointure d'un torchon humide. La semoule ne doit jamais toucher le bouillon.",
    record: {
      provenance: "place Seffarine, Fès",
      materials: "cuivre étamé",
      acquired: "8 juin 2024, 650 dirhams",
      state: "étamage usé au fond, une poignée ressoudée",
    },
    sketch: {
      alt: "Croquis annoté du couscoussier, le keskes posé sur la marmite. Notes manuscrites : 3 passages vapeur, semoule non tassée ; panier percé ; jointure lutée ; en bas : bouillon, ≈ 6 l. Place Seffarine, Fès.",
    },
    buy: {
      where:
        "Épiceries orientales et magasins d'ustensiles. L'inox dure plus longtemps, l'aluminium chauffe plus vite.",
      offers: [
        { product: "Couscoussier en aluminium, 6 l", details: "Expédié sous 48 h" },
        {
          product: "Couscoussier en inox, 8 l, fond induction",
          details: "Expédié sous 48 h",
          note: "pour les grandes tablées",
        },
      ],
    },
  },
  "noodle-basket": {
    name: "Panier à nouilles",
    of: "un panier à nouilles",
    categoryLabel: "Blanchiment",
    region: "Viêt Nam",
    lede: "Le petit panier à long manche du marchand de phở. Une portion de nouilles, une ou deux secondes dans l'eau bouillante, et le bol est prêt.",
    peek: {
      fallback: "une petite passoire à manche",
      where: "épiceries asiatiques, rayon ustensiles",
    },
    names: [
      { gloss: "l'épuisette à ébouillanter" },
      { gloss: "celle des nouilles de phở" },
      { gloss: "l'épuisette en grillage" },
    ],
    history:
      "Le phở naît au début du XXe siècle dans le Nord du Viêt Nam, dans la province de Nam Định puis à Hanoï. Les premiers marchands portaient leur cuisine à l'épaule, au bout d'une palanche : c'était le gánh phở. Les nouilles fraîches, déjà cuites, ne font que passer dans l'eau bouillante pour se réchauffer. Le vợt trụng sert à ce geste, bol après bol.",
    areas: { grown: { label: "Usage quotidien : tout le Viêt Nam" } },
    materials:
      "Un panier profond en grillage d'inox, d'environ 14 cm de diamètre. Un long manche en bois ou en bambou, qui ne chauffe pas, souvent terminé par un crochet.",
    steps: [
      "Garde une petite casserole d'eau à gros bouillons, à part du bouillon.",
      "Mets une seule portion de bánh phở dans le panier : l'eau doit circuler.",
      "Plonge le panier, secoue-le, ressors-le : une ou deux secondes suffisent pour des nouilles fraîches.",
      "Égoutte d'un coup sec et renverse les nouilles dans un bol chaud.",
      "Pose la viande et verse le bouillon brûlant par-dessus.",
    ],
    care: {
      before: "Lave-le à l'eau chaude savonneuse avant le premier usage et rince bien.",
      after: "Brosse le grillage à l'eau chaude tout de suite, avant que l'amidon ne sèche.",
      store: "Suspends-le par son crochet, manche bien sec.",
    },
    fallback:
      "Si tu n'en as pas, une petite passoire à manche ou une large écumoire font l'affaire. Plonge et ressors aussitôt, sans laisser les nouilles dans l'eau.",
    record: {
      provenance: "chợ Đồng Xuân, Hanoï",
      materials: "grillage d'inox, manche en bambou",
      acquired: "9 mars 2025, 60 000 đồng",
      state: "grillage un peu cabossé, manche noirci au bout",
    },
    sketch: {
      alt: "Croquis annoté du vợt trụng plongé dans la marmite d'eau bouillante. Notes manuscrites : manche bambou, crochet pour pendre ; grillage inox, Ø ≈ 14 cm ; 1 à 2 s ; 1 portion à la fois. Chợ Đồng Xuân, Hanoï.",
    },
    buy: {
      where:
        "Épiceries asiatiques, au rayon ustensiles, et boutiques d'équipement pour la restauration.",
      offers: [
        {
          product: "Vợt trụng en inox, manche en bois, Ø 14 cm",
          details: "Retrait en boutique ou livraison sous 24 h",
        },
        {
          product: "Lot de 2 paniers à nouilles, Ø 12 et 14 cm",
          details: "Expédié sous 48 h",
          note: "un pour les nouilles, un pour les germes de soja",
        },
      ],
    },
    recipes: {
      "pho-bo": { role: "Réchauffe chaque portion de bánh phở juste avant le bouillon." },
    },
  },
} satisfies UtensilSheetTexts;
