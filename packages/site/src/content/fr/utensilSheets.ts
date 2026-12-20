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
      "Faire tremper le riz gluant une nuit, quatre heures au minimum.",
      "Verser 5 cm d'eau dans la marmite et porter à gros bouillons. L'eau ne doit jamais toucher le riz.",
      "Égoutter le riz dans le panier mouillé, le couvrir d'un linge et laisser cuire 15 minutes.",
      "Retourner le bloc de riz d'un coup de poignet dans le panier, puis compter encore 5 à 10 minutes.",
      "L'étaler sur un plateau en bois, l'éventer pour chasser la vapeur, puis le ranger dans le tip khao.",
    ],
    care: {
      before:
        "Faire tremper un panier neuf plusieurs heures, une nuit si possible, pour lui ôter son goût de bambou. Le mouiller avant chaque cuisson.",
      after: "Gratter le riz collé, puis rincer à l'eau claire, sans savon.",
      store:
        "Le laisser sécher complètement, au soleil si possible, avant de le ranger au sec. Humide, il moisit.",
    },
    fallback:
      "Prendre un panier vapeur ou une passoire fine tapissée d'un linge humide, sur une casserole couverte. Retourner le riz à mi-cuisson de la même façon.",
    record: {
      materials: "bambou tressé, aluminium",
    },
    sketch: {
      alt: "Croquis rapide à la plume rehaussé de lavis : le huad, cône évasé de bambou tressé, plein de riz qui fume sous un linge replié, calé dans le col étroit du mo nueng, une marmite ventrue en métal. Notes manuscrites : Ø ≈ 28 cm ; huad : bambou tressé serré ; mo nueng : marmite en aluminium ; 5 cm d'eau.",
    },
    buy: {
      where: "Épiceries asiatiques, au rayon ustensiles, souvent en kit avec la marmite.",
      offers: [
        { product: "Kit huad et marmite en aluminium, Ø 28 cm", details: "Expédié sous 48 h" },
        {
          product: "Huad seul, bambou tressé, 28 cm",
          details: "Retrait en boutique ou livraison sous 24 h",
          note: "en prendre deux, ils s'usent",
        },
        { product: "Tip khao, panier de service à couvercle", details: "Expédié sous 48 h" },
      ],
    },
    recipes: {
      "laab-moo": { role: "Le riz gluant qui l'accompagne, pris à la main." },
      "laab-kai": { role: "Le riz gluant servi avec, pris à la main lui aussi." },
      "laab-ped": { role: "Le riz gluant du laab de canard, pris à la main." },
      "laab-pa": { role: "Le riz gluant qui l'accompagne, cuit à la vapeur." },
      "laab-tao-hu": { role: "Le riz gluant qui l'accompagne, roulé en boulettes." },
      "laab-ngua": { role: "Le riz gluant servi à côté, pour pincer le bœuf." },
    },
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
      "Basalte vésiculé, taillé d'un seul bloc. Se méfier des imitations en béton mêlé de grains volcaniques.",
    steps: [
      "Poser le molcajete sur un torchon plié : il ne glissera pas.",
      "Écraser d'abord l'ail avec le gros sel, en roulant le tejolote contre les parois.",
      "Ajouter les piments grillés, puis les tomates, une poignée à la fois.",
      "Broyer en cercles, sans taper, pour une sauce grenue, pas une purée.",
      "Servir dans le molcajete : il garde la sauce à bonne température.",
    ],
    care: {
      before:
        "Le culotter avant le premier usage : broyer du riz blanc cru, rincer, et recommencer jusqu'à ce que le riz ne grisaille plus. Finir par une pâte d'ail.",
      after:
        "Rincer à l'eau chaude avec une brosse dure, sans savon de préférence : la pierre poreuse garde les odeurs.",
      store: "Le laisser sécher à l'air libre avant de le ranger.",
    },
    fallback: "Prendre un mortier en granit, ou un mixeur par à-coups. La sauce sera plus lisse.",
    record: {
      materials: "basalte noir taillé d'un bloc",
    },
    sketch: {
      alt: "Croquis rapide à la plume rehaussé de lavis : le molcajete, mortier de pierre grise criblée de petits trous, sur trois pieds courts, le tejolote dressé dedans contre le bord. Notes manuscrites : Ø ≈ 20 cm ; tejolote ; basalte vésiculé, taillé d'un seul bloc ; broyer en cercles, sans taper.",
    },
    buy: {
      where:
        "Épiceries mexicaines et boutiques d'ustensiles. Vérifier que la pierre est taillée d'un seul bloc.",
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
      "Huiler le fond et le tapisser d'oignons émincés : ils protègent la viande.",
      "Poser la viande et les épices, avec un fond d'eau seulement.",
      "Mettre le tajine sur un diffuseur, à feu doux, et fermer le couvercle.",
      "Laisser mijoter sans soulever le couvercle trop souvent : la vapeur fait le travail.",
      "Servir dans le tajine, à même la table.",
    ],
    care: {
      before:
        "Culotter un tajine neuf : le tremper au moins une heure, frotter l'intérieur d'huile d'olive, le passer au four doux et l'y laisser refroidir.",
      after:
        "Laver à l'eau chaude, sans détergent fort. Jamais d'eau froide sur un tajine chaud, ni de tajine froid sur un feu vif.",
      store: "Le laisser sécher complètement avant de le ranger, couvercle posé.",
    },
    fallback:
      "Prendre une cocotte en fonte à couvercle lourd, à feu très doux. Mettre moins d'eau que d'habitude.",
    record: {
      materials: "terre cuite vernissée",
    },
    sketch: {
      alt: "Croquis rapide à la plume rehaussé de lavis : le tajine de terre cuite, un plat creux à large bord coiffé de son couvercle conique, terminé par un petit bouton creux. Notes manuscrites : couvercle conique ; terre cuite vernissée ; jamais d'eau froide sur un tajine chaud ; Ø ≈ 30 cm.",
    },
    buy: {
      where:
        "Épiceries orientales et magasins d'ustensiles. Pour cuire, choisir un tajine de cuisson, pas un tajine décoratif.",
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
      "Piler d'abord l'ail et les piments.",
      "Ajouter les haricots kilomètre et les tomates, les écraser à peine.",
      "Verser la papaye râpée, le citron vert, le sucre de palme et la sauce de poisson.",
      "Frapper d'une main et retourner de l'autre avec une cuillère, au rythme du pilon.",
      "Goûter et rectifier : acide, salé, sucré, piquant.",
    ],
    care: {
      before: "Le rincer à l'eau tiède avant le premier usage.",
      after: "Rincer à l'eau tiède, sans savon : la terre poreuse en prendrait l'odeur.",
      store:
        "Laisser sécher complètement, pilon compris, sinon le bois moisit. Éviter les chocs, la terre se fend vite.",
    },
    fallback:
      "Prendre un saladier solide et le bout d'un rouleau à pâtisserie. Frapper doucement : meurtrir, pas broyer.",
    record: {
      materials: "terre cuite brute, pilon en bois",
    },
    sketch: {
      alt: "Croquis rapide à la plume rehaussé de lavis : le krok, mortier de terre cuite sur son pied, le pilon en bois et une cuillère dressés dedans sur de la papaye râpée et un piment. Notes manuscrites : pilon en bois dur ; meurtrir, pas broyer ; terre cuite brute ; Ø ≈ 25 cm.",
    },
    buy: {
      where:
        "Épiceries asiatiques bien fournies et boutiques d'ustensiles. Le transport est risqué : vérifier l'emballage.",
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
    recipes: {
      "som-tam": { role: "Pour piler la papaye sans la réduire en purée." },
      "laab-moo": { role: "Pour piler le riz gluant grillé en poudre grossière : le khao khua." },
      "laab-kai": { role: "Pour piler le kheuang lap, la pâte grillée de Luang Prabang." },
      "laab-ped": { role: "Pour piler le khao khua." },
      "laab-pa": { role: "Pour piler la pâte d'ail, d'échalotes et d'aubergines noircies." },
      "laab-tao-hu": { role: "Pour piler le riz gluant grillé : le khao khua." },
      "laab-ngua": { role: "Pour piler le khao khua, en poudre grossière." },
    },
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
      "Terre cuite autrefois ; cuivre étamé pour le modèle traditionnel, martelé par les dinandiers, comme ceux de Fès ; aluminium ou inox aujourd'hui. Deux pièces : la marmite et le panier percé qui s'y emboîte.",
    steps: [
      "Mouiller la semoule d'eau salée, la rouler entre les paumes, puis l'huiler.",
      "Luter la jointure entre marmite et panier avec une bande de tissu enduite de pâte, pour que la vapeur ne fuie pas.",
      "Verser la semoule dans le panier sans tasser, sur le bouillon frémissant. Compter 15 à 20 minutes une fois que la vapeur la traverse.",
      "La renverser dans un grand plat, l'arroser d'eau et l'égrener du bout des doigts.",
      "Recommencer deux fois. Au dernier passage, ajouter le beurre.",
    ],
    care: {
      before: "Laver un couscoussier neuf à l'eau chaude savonneuse et bien rincer.",
      after:
        "Déboucher les trous du panier avec une brosse. Pas de tampon métallique sur l'aluminium.",
      store: "Le ranger bien sec, le panier dans la marmite.",
    },
    fallback:
      "Poser une passoire métallique sur un faitout et luter la jointure d'un torchon humide. La semoule ne doit jamais toucher le bouillon.",
    record: {
      materials: "cuivre étamé",
    },
    sketch: {
      alt: "Croquis rapide à la plume rehaussé de lavis : le couscoussier en cuivre, le keskes plein de semoule posé sur la marmite, un filet de vapeur au-dessus, leur jointure serrée dans une bande de tissu. Notes manuscrites : sans tasser ; luter la jointure ; cuivre étamé ; ≈ 6 l.",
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
    lede: "Le petit panier à long manche du marchand de phở. Une portion de nouilles, quelques secondes dans l'eau bouillante, et le bol est prêt.",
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
      "Garder une petite casserole d'eau à gros bouillons, à part du bouillon.",
      "Mettre une seule portion de bánh phở dans le panier : l'eau doit circuler.",
      "Plonger le panier, le secouer, le ressortir : 10 à 30 secondes suffisent pour des nouilles fraîches.",
      "Égoutter d'un coup sec et renverser les nouilles dans un bol chaud.",
      "Poser la viande et verser le bouillon brûlant par-dessus.",
    ],
    care: {
      before: "Le laver à l'eau chaude savonneuse avant le premier usage et bien rincer.",
      after: "Brosser le grillage à l'eau chaude tout de suite, avant que l'amidon ne sèche.",
      store: "Le suspendre par son crochet, manche bien sec.",
    },
    fallback:
      "Prendre une petite passoire à manche ou une large écumoire. Plonger et ressortir aussitôt, sans laisser les nouilles dans l'eau.",
    record: {
      materials: "grillage d'inox, manche en bambou",
    },
    sketch: {
      alt: "Croquis rapide à la plume rehaussé de lavis : le panier à nouilles, un panier profond de grillage fin au long manche de bambou terminé par un crochet de fil, plongé avec ses nouilles dans une grande marmite à deux anses où l'eau bout et fume. Notes manuscrites : grillage d'inox ; manche en bambou ; Ø ≈ 14 cm ; 10 à 30 secondes.",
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
