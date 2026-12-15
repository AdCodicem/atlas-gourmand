import type { IngredientSheetTexts } from "../ingredientSheetTexts";

/*
 * The encyclopedia's ingredient sheets in French — the journal's own words, by pantry ref.
 * Facts checked against sources (botanical references, encyclopedias, the trade's own sites); the
 * journal's records — markets, dates, prices paid, anecdotes — are the explorer's, and fictional.
 */
export const ingredientSheets = {
  culantro: {
    name: "Coriandre longue",
    of: "de la coriandre longue",
    familyLabel: "Apiacées",
    lede: "La coriandre longue. Une herbe d'Amérique tropicale, qui a fini sur le plateau d'herbes du phở.",
    peek: {
      substitute: "la coriandre, en doublant la dose",
      where: "épiceries asiatiques et antillaises, au frais",
    },
    botany: {
      habit:
        "Herbe bisannuelle ou vivace, en rosette basse de 20 à 50 cm. Ses feuilles allongées, jusqu'à 30 cm, sont bordées de dents épineuses.",
      part: "Feuilles fraîches, cueillies avant la montée en fleurs.",
    },
    names: [
      { where: "Viêt Nam", gloss: "« la coriandre à épines »" },
      { where: "Thaïlande", gloss: "« la coriandre des Occidentaux »" },
      { where: "Antilles", gloss: "« le chardon béni »" },
      { where: "Porto Rico" },
      { where: "Amérique centrale" },
    ],
    areas: {
      origin: "Origine : Mexique, Amérique centrale, Caraïbes, nord de l'Amérique du Sud",
      grown: "Cultivée : Asie du Sud-Est",
    },
    taste:
      "Plus puissante que la coriandre, avec la même note verte et citronnée. Elle tient à la cuisson et au séchage, là où la coriandre s'éteint.",
    uses: "Mixée crue dans les sauces vertes des Caraïbes et dans le recaíto. En Asie du Sud-Est, ciselée sur les soupes et les salades.",
    substitute:
      "[[cilantro|La coriandre]], en doublant la dose et en l'ajoutant au dernier moment.",
    season:
      "Toute l'année en importation. Au jardin, l'été, à mi-ombre : en plein soleil, elle monte vite en fleurs.",
    choose: "Des feuilles d'un vert franc, fermes, sans tige florale au centre de la rosette.",
    keep: "Roulée dans un papier humide, une semaine au réfrigérateur. Elle se congèle et se sèche bien.",
    note: {
      title: "Au marché",
      text: "Au marché Bến Thành, la marchande m'a tendu une feuille à froisser avant de me laisser payer. L'odeur est restée sur mes doigts jusqu'au soir. Si tu en trouves, froisse-la aussi : c'est la coriandre, en plus fort.",
      signature: "Hồ Chí Minh-Ville, mars 2025",
    },
    record: { place: "marché Bến Thành, Hồ Chí Minh-Ville", date: "14 mars 2025" },
    drawing: {
      alt: "Gravure coloriée du panicaut fétide : rosette de larges feuilles dentées, tige ramifiée portant des capitules rosés entourés de bractées épineuses, racine pivotante ; détails du fruit numérotés 1 et 2, légende « Panicaut fétide », pl. 585.",
      credit:
        "Théodore Descourtilz, Flore pittoresque et médicale des Antilles, pl. 585 (Biodiversity Heritage Library, CC BY 2.0)",
    },
    buy: {
      where:
        "Épiceries asiatiques et antillaises, parfois sous le nom de « coriandre longue » ou de « chadron béni ». En surgelé chez les grossistes asiatiques.",
      offers: [
        { product: "Botte fraîche, environ 50 g", details: "Livraison en Île-de-France sous 24 h" },
        {
          product: "Feuilles hachées surgelées, 200 g",
          details: "Expédition en caisse isotherme",
          note: "parfait pour le recaíto",
        },
        {
          product: "Sachet de graines, environ 200 graines",
          details: "Semis au printemps, à mi-ombre",
        },
      ],
    },
    recipes: {
      recaito: "L'herbe maîtresse : c'est elle, le recao, qui donne son nom à la pâte.",
      "chadon-beni-sauce": "Mixée crue avec l'ail et le piment, elle fait toute la sauce.",
      "pho-bo": "Une herbe parmi d'autres sur le plateau, à la mode du Sud.",
    },
  },
  "thai-basil": {
    name: "Basilic thaï",
    of: "du basilic thaï",
    familyLabel: "Lamiacées",
    lede: "Le basilic thaï. Des tiges violettes, des fleurs mauves et un parfum d'anis qui tient tête au bouillon chaud.",
    peek: {
      substitute: "du basilic commun, moins anisé",
      where: "épiceries asiatiques, en botte au frais",
    },
    botany: {
      habit:
        "Herbe tropicale à tige carrée et violacée, cultivée en annuelle sous nos climats. Petites feuilles étroites et brillantes, fleurs rose-mauve en épis.",
      part: "Feuilles et sommités fraîches.",
    },
    names: [
      { where: "Viêt Nam", gloss: "« le basilic-cannelle »" },
      { where: "Thaïlande" },
      { where: "Taïwan", gloss: "« la pagode à neuf étages »" },
      { where: "France" },
    ],
    areas: { origin: "Origine : Asie du Sud-Est" },
    taste:
      "Anisé, avec une pointe de réglisse et de poivre. Il supporte mieux la chaleur que le basilic méditerranéen.",
    uses: "Cru sur le plateau du phở dans le Sud du Viêt Nam. Jeté à la dernière minute dans les currys et les sautés thaïs.",
    substitute: "Du basilic commun, plus doux et moins anisé.",
    season:
      "Toute l'année en importation. En France, il pousse en pot l'été, au soleil et au chaud.",
    choose: "Des feuilles brillantes, sans taches noires, sur des tiges bien violettes.",
    keep: "Jamais au froid : il noircit sous 10 °C. Tiges dans un verre d'eau, à température ambiante, deux ou trois jours.",
    note: {
      title: "À table",
      text: "Dans une échoppe de Hồ Chí Minh-Ville, mon voisin a effeuillé tout le bouquet dans son bol. Je l'ai imité, et le bouillon a pris un goût d'anis. Effeuille-le au-dessus du bol, pas avant : froissé, il noircit vite.",
      signature: "Hồ Chí Minh-Ville, mars 2025",
    },
    record: { place: "échoppe de phở, quận 3, Hồ Chí Minh-Ville", date: "15 mars 2025" },
    drawing: {
      alt: "Lithographie coloriée d'un basilic à épis pourpres : tige feuillue et trois grappes de fleurs rose violacé, croquis de fleurs au crayon à côté ; légende « Ocimum americanum – Ocimum basilicum var. purpurascens », planche 407.",
      credit: "Francisco Manuel Blanco, Flora de Filipinas, pl. 407 (domaine public)",
    },
    buy: {
      where:
        "Épiceries asiatiques, au rayon frais, en botte. Plants et graines en jardinerie au printemps.",
      offers: [
        { product: "Botte fraîche, environ 80 g", details: "Livraison en Île-de-France sous 24 h" },
        {
          product: "Plant en pot de 10 cm",
          details: "À rentrer avant les premières fraîcheurs",
          note: "il déteste le froid",
        },
        { product: "Sachet de graines, 0,5 g", details: "Semis au chaud à partir d'avril" },
      ],
    },
    recipes: { "pho-bo": "Effeuillé cru dans le bol, à la mode du Sud." },
  },
  cilantro: {
    name: "Coriandre",
    of: "de la coriandre",
    familyLabel: "Apiacées",
    lede: "La coriandre. Au Viêt Nam, elle tombe hachée sur le bol de phở avec la ciboule, au Nord comme au Sud.",
    peek: { substitute: "le ngò gai, moitié moins", where: "partout, au rayon frais" },
    botany: {
      habit:
        "Herbe annuelle jusqu'à 50 cm. Feuilles larges et lobées à la base, très fines en haut de tige.",
      part: "Feuilles et tiges fraîches. Les racines en Thaïlande, les graines sèches comme épice.",
    },
    names: [
      { where: "Sud du Viêt Nam" },
      { where: "Nord du Viêt Nam" },
      { where: "Thaïlande" },
      { where: "Pérou" },
      { where: "France" },
    ],
    areas: { origin: "Origine : bassin méditerranéen" },
    taste:
      "Verte et citronnée. Certains lui trouvent un goût de savon : c'est génétique, affaire d'un récepteur sensible aux aldéhydes.",
    uses: "Toujours crue, ajoutée au dernier moment : la chaleur l'éteint. Au Pérou, où on l'appelle culantro, elle parfume le ceviche.",
    substitute: "Le [[culantro|ngò gai]], plus puissant : divise la dose par deux.",
    season:
      "Toute l'année. Au jardin, au printemps et à l'automne : la chaleur la fait monter en graines.",
    choose: "Une botte d'un vert vif, sans feuilles jaunies ni tiges molles.",
    keep: "Tiges dans un verre d'eau, sous un sac, au réfrigérateur : deux à trois semaines. Séchée ou congelée, elle perd son parfum.",
    note: {
      title: "Au comptoir",
      text: "À Hanoï, la marchande de phở m'a demandé « rau mùi ? » avant même que je m'asseye. Ici, la coriandre ne se discute pas, elle se dose. Si tu n'en veux pas, dis-le à la commande : « không rau mùi ».",
      signature: "Hanoï, février 2025",
    },
    record: { place: "chợ Hàng Da, Hanoï", date: "21 février 2025" },
    drawing: {
      alt: "Chromolithographie de la coriandre : tiges aux feuilles finement découpées, ombelles de fleurs roses et de fruits mûrs, plantule aux feuilles larges ; détails numérotés de 1 à 14 (fleurs, pétales, étamines, fruits coupés), légende « Coriandrum sativum L. ».",
      credit: "Köhler's Medizinal-Pflanzen, pl. 145 (domaine public)",
    },
    buy: {
      where:
        "Partout, au rayon frais. Les épiceries asiatiques la vendent en grosses bottes, souvent avec les racines.",
      offers: [
        {
          product: "Grosse botte avec racines, environ 100 g",
          details: "Livraison en Île-de-France sous 24 h",
        },
        { product: "Sachet de graines, 5 g", details: "Semis échelonnés d'avril à septembre" },
        {
          product: "Graines de coriandre entières, 50 g",
          details: "Expédition sous 48 h",
          note: "pour le bouillon, c'est une autre épice",
        },
      ],
    },
    recipes: {
      ceviche: "Ciselée sur le poisson juste avant de servir.",
      "larb-kai": "Avec la menthe et la ciboule, l'une des herbes de la salade.",
      "pho-bo": "Hachée sur le bol avec la ciboule, au dernier moment.",
    },
  },
  scallion: {
    name: "Ciboule",
    of: "de la ciboule",
    familyLabel: "Amaryllidacées",
    lede: "La ciboule. Pas de bulbe, des feuilles creuses, et une poignée émincée sur presque tous les bols du Viêt Nam.",
    peek: {
      substitute: "la cébette, ou le vert d'un oignon nouveau",
      where: "partout, au rayon frais",
    },
    botany: {
      habit:
        "Plante vivace en touffes, sans vrai bulbe. Ses feuilles et ses hampes sont creuses, d'où son nom latin.",
      part: "Feuilles vertes et base blanche, fraîches.",
    },
    names: [
      { where: "Viêt Nam", gloss: "« l'oignon à feuilles »" },
      { where: "Hanoï" },
      { where: "Chine" },
      { where: "Japon" },
      { where: "France" },
    ],
    areas: {
      origin: "Origine : Mongolie, Sibérie, nord-ouest de la Chine",
      grown: "Cultivée : Chine, Corée, Japon, Viêt Nam",
    },
    taste: "Un oignon doux et vert. Le blanc pique un peu, le vert est plus herbacé.",
    uses: "Émincée crue sur le phở. À Hanoï, on sert aussi les blancs entiers à part, juste blanchis.",
    substitute: "La cébette, ou le vert des oignons nouveaux.",
    season: "Toute l'année, avec un pic du printemps à l'automne.",
    choose: "Des feuilles fermes et bien vertes, un blanc net, sans partie visqueuse.",
    keep: "Une semaine au réfrigérateur, dans un sac. Racines dans un verre d'eau, elle repousse.",
    note: {
      title: "Au comptoir",
      text: "À Hanoï, on a posé à côté de mon bol une soucoupe de blancs de ciboule à peine ébouillantés. Je les ai croqués entre deux gorgées de bouillon. Essaie : c'est doux, presque sucré.",
      signature: "Hanoï, février 2025",
    },
    record: { place: "phố Bát Đàn, Hanoï", date: "22 février 2025" },
    drawing: {
      alt: "Gravure coloriée de la ciboule : grosse ombelle sphérique de fleurs crème au sommet d'une hampe creuse, base renflée avec racines ; fleurs isolées notées a et b, légende manuscrite « Allium fistulosum L. », Tab. XXVI.",
      credit:
        "Adolphus Ypey, Vervolg ob de Avbeeldingen der Artseny-Gewassen, tab. XXVI (domaine public)",
    },
    buy: {
      where:
        "Partout, au rayon frais. Les épiceries asiatiques la vendent en grosses bottes, moins chères.",
      offers: [
        { product: "Botte d'environ 150 g", details: "Livraison en Île-de-France sous 24 h" },
        { product: "Sachet de graines de ciboule, 1 g", details: "Semis de mars à août" },
      ],
    },
    recipes: {
      "pho-bo": "Émincée sur le bol, les blancs servis blanchis à part.",
      "larb-kai": "Ciselée dans la salade, avec la menthe et la coriandre.",
    },
  },
  "star-anise": {
    name: "Anis étoilé",
    of: "de l'anis étoilé",
    familyLabel: "Schisandracées",
    lede: "La badiane. Une étoile à huit branches, cueillie verte dans les montagnes de Lạng Sơn, qui donne au bouillon du phở sa note douce.",
    peek: {
      substitute: "anis vert ou fenouil, dans une mousseline",
      where: "épiceries asiatiques, magasins d'épices",
    },
    botany: {
      habit:
        "Arbre toujours vert, de 2 à 6 m au Viêt Nam. Son fruit est une étoile de six à huit branches, chacune portant une graine.",
      part: "Fruit cueilli avant maturité, séché jusqu'à virer au brun-rouge.",
    },
    names: [
      { where: "Viêt Nam" },
      { where: "Chine", gloss: "« huit cornes »" },
      { where: "France", gloss: "du persan bādiyān, « anis »" },
      { where: "France" },
    ],
    areas: { origin: "Origine : Guangxi et nord-est du Viêt Nam (Lạng Sơn, Cao Bằng)" },
    taste:
      "Anisé, chaud et doux, plus puissant que l'anis vert. Les deux doivent leur goût à la même molécule, l'anéthol.",
    uses: "Grillée à sec puis infusée dans le bouillon du phở. Elle entre aussi dans le cinq-épices chinois.",
    substitute:
      "Des graines d'anis vert ou de fenouil, plus discrètes, enfermées dans une mousseline.",
    season:
      "Deux récoltes au Viêt Nam, en juillet-août et en novembre-décembre. Séchée, on la trouve toute l'année.",
    choose:
      "Des étoiles entières, brun-rouge, à huit branches régulières. Achète-la au rayon alimentaire : sa cousine japonaise, Illicium anisatum, est toxique et ne se distingue pas à l'œil une fois sèche.",
    keep: "Un an dans un bocal fermé, à l'abri de la lumière. Moulue, elle s'évente en quelques mois.",
    note: {
      title: "Au marché",
      text: "Au marché de Kỳ Lừa, les sacs de badiane embaumaient toute l'allée. La marchande triait les étoiles au nombre de branches : huit bien égales, c'est le premier choix. Compte-les aussi, ça ne prend qu'un instant.",
      signature: "Lạng Sơn, avril 2025",
    },
    record: { place: "chợ Kỳ Lừa, Lạng Sơn", date: "8 avril 2025" },
    drawing: {
      alt: "Gravure coloriée de l'anis étoilé : rameau aux feuilles lancéolées vert sombre et deux fleurs roses à cramoisies, grande étoile brun-rouge à huit branches en bas, deux d'entre elles ouvertes sur leur graine ; détails numérotés de 1 à 6 (fleur vue de dessus, étamine, anneau des carpelles, follicule, graine, graine en coupe), légende « Illicium verum Hook. f. — Badianier de Chine — anis étoilé », planche 31.",
    },
    buy: {
      where: "Épiceries asiatiques et magasins d'épices. Préfère les étoiles entières à la poudre.",
      offers: [
        { product: "Étoiles entières, 50 g", details: "Expédition sous 48 h" },
        {
          product: "Sachet de 100 g, origine Viêt Nam",
          details: "Livraison en Île-de-France sous 24 h",
          note: "beaucoup d'étoiles cassées",
        },
        { product: "Badiane moulue, 40 g", details: "Expédition sous 48 h" },
      ],
    },
    recipes: { "pho-bo": "Grillée à sec, elle infuse le bouillon pendant toute la cuisson." },
  },
  "cinnamon-stick": {
    name: "Cannelle de Chine",
    of: "de la cannelle de Chine",
    familyLabel: "Lauracées",
    lede: "La cannelle du Viêt Nam. Une écorce épaisse de casse, plus puissante et plus sucrée que la cannelle de Ceylan.",
    peek: {
      substitute: "la cannelle de Ceylan, un peu plus",
      where: "épiceries asiatiques, sous le nom de cassia",
    },
    botany: {
      habit:
        "Arbre toujours vert, cultivé en plantations dans le nord du Viêt Nam. Dans le Centre, une espèce voisine, Cinnamomum loureiroi, donne la quế Trà My.",
      part: "Écorce séchée, roulée en bâtons épais.",
    },
    names: [
      { where: "Viêt Nam" },
      { where: "Chine" },
      { where: "Commerce international" },
      { where: "France" },
    ],
    areas: {
      origin: "Origine : Chine du Sud",
      grown: "Cultivée : nord et centre du Viêt Nam (Yên Bái, Quảng Nam, Quảng Ngãi)",
    },
    taste:
      "Chaude, sucrée, presque piquante. Bien plus franche que la cannelle de Ceylan, plus fine et florale.",
    uses: "Un bâton suffit pour le bouillon du phở, avec [[star-anise|la badiane]]. Le Mexique, lui, cuisine à la cannelle de Ceylan : c'est elle qu'il faut au mole.",
    substitute: "La cannelle de Ceylan, plus douce : prévois-en un peu plus.",
    season: "Épice sèche, disponible toute l'année.",
    choose:
      "Un bâton épais, d'une seule couche, dur et très odorant. La cannelle de Ceylan, elle, s'enroule en fines couches friables.",
    keep: "Un an ou deux en bâtons, dans un bocal fermé. Riche en coumarine, elle se dose : pas de grosses quantités tous les jours.",
    note: {
      title: "Au marché",
      text: "À Văn Yên, les fagots d'écorce sèchent au bord des routes. On m'a fait mâcher un éclat : sucré d'abord, puis ça brûle. Un seul bâton suffit pour ta marmite, crois-moi.",
      signature: "Yên Bái, novembre 2024",
    },
    record: { place: "marché de Mậu A, Văn Yên", date: "18 novembre 2024" },
    drawing: {
      alt: "Chromolithographie de la casse de Chine : rameau aux longues feuilles luisantes à trois nervures, panicule de petites fleurs jaune-vert ; détails numérotés de 1 à 7 (fleur, coupe, étamines, pistil, fruit), légende « Cinnamomum Cassia Blume ».",
      credit: "Köhler's Medizinal-Pflanzen, pl. 77 (domaine public)",
    },
    buy: {
      where:
        "Épiceries asiatiques et magasins d'épices, souvent sous le nom de « cannelle de Chine » ou de « cassia ».",
      offers: [
        {
          product: "Bâtons de quế de Yên Bái, 100 g",
          details: "Livraison en Île-de-France sous 24 h",
        },
        {
          product: "Écorce de quế Trà My, 50 g",
          details: "Expédition sous 48 h",
          note: "la plus parfumée",
        },
        { product: "Quế moulue, 50 g", details: "Expédition sous 48 h" },
      ],
    },
    recipes: { "pho-bo": "Un bâton dans le bouillon, avec la badiane." },
  },
  "black-cardamom": {
    name: "Cardamome noire",
    of: "de la cardamome noire",
    familyLabel: "Zingibéracées",
    lede: "La cardamome noire du phở. Un gros fruit ridé, séché au feu de bois dans les montagnes du Nord.",
    peek: {
      substitute: "la cardamome noire de l'Inde",
      where: "épiceries asiatiques, sous le nom de tsaoko",
    },
    botany: {
      habit:
        "Grande herbe vivace à rhizome, cousine du gingembre, autrefois nommée Amomum tsao-ko. Elle pousse au-dessus de 1 000 m, sous le couvert de la forêt.",
      part: "Fruit séché au-dessus d'un feu, puis fendu pour ses graines.",
    },
    names: [
      { where: "Viêt Nam" },
      { where: "Lào Cai" },
      { where: "Chine", gloss: "« fruit d'herbe »" },
      { where: "France" },
    ],
    areas: { origin: "Origine : Yunnan et hautes terres du nord du Viêt Nam" },
    taste:
      "Fumé, résineux, avec une fraîcheur presque mentholée. Rien à voir avec la cardamome verte.",
    uses: "Fendue, grillée à sec, puis plongée dans le bouillon du phở avec [[star-anise|la badiane]] et [[cinnamon-stick|la cannelle]].",
    substitute: "La cardamome noire de l'Inde, Amomum subulatum, plus petite et fumée elle aussi.",
    season:
      "Récoltée d'août à octobre et séchée au feu sur place. Sèche, on la trouve toute l'année.",
    choose:
      "Des fruits entiers, durs, brun foncé, avec une nette odeur de fumée. La cardamome noire indienne a des gousses plus petites.",
    keep: "Un an entière, en bocal fermé. Ouvre-la au dernier moment.",
    note: {
      title: "Au marché",
      text: "Au marché de Sa Pa, une femme hmong m'a mis un fruit dans la main et m'a dit de le sentir. Ça sentait le feu de camp. Fais-le griller une minute avant de le casser, l'odeur double.",
      signature: "Sa Pa, octobre 2024",
    },
    record: { place: "marché de Sa Pa, Lào Cai", date: "26 octobre 2024" },
    drawing: { alt: "" },
    buy: {
      where:
        "Épiceries asiatiques, au rayon épices, parfois sous le nom de « cardamome chinoise » ou de « tsaoko ».",
      offers: [
        { product: "Fruits entiers, 50 g", details: "Livraison en Île-de-France sous 24 h" },
        {
          product: "Tsaoko du Viêt Nam, 30 g",
          details: "Expédition sous 48 h",
          note: "fumé à souhait",
        },
      ],
    },
    recipes: { "pho-bo": "Fendue et grillée, elle donne au bouillon sa note fumée." },
  },
  "fish-sauce": {
    name: "Nuoc-mâm",
    of: "du nuoc-mâm",
    lede: "La sauce de poisson. Des anchois et du sel, rien d'autre, et un an de patience dans des cuves de bois.",
    peek: {
      substitute: "la sauce soja claire, sans poisson",
      where: "épiceries asiatiques, appellation Phú Quốc",
    },
    making:
      "Des anchois frais, les cá cơm, sont mêlés à du sel, environ trois parts de poisson pour une de sel. À Phú Quốc, ils fermentent douze à dix-huit mois dans de grandes cuves de bois cerclées de rotin, puis on soutire le jus.",
    names: [
      { where: "Viêt Nam", gloss: "« eau de poisson »" },
      { where: "France" },
      { where: "Thaïlande" },
      { where: "Laos" },
    ],
    areas: { origin: "Production : côtes du Viêt Nam, île de Phú Quốc" },
    taste: "Salé, profond, très umami. Plus il est riche en azote, moins il paraît salé.",
    uses: "Il sale le bouillon du phở en fin de cuisson et fait la sauce du bún chả. En Thaïlande, on le pile dans le som tam.",
    substitute:
      "La sauce soja claire, pour une version sans poisson. Le goût change, le salé reste.",
    season: "Toute l'année. À Phú Quốc, les anchois se pêchent surtout d'août à novembre.",
    choose:
      "Regarde le degré d'azote sur l'étiquette : à partir de 30 °N, c'est la qualité supérieure. Le nước mắm nhĩ, le premier jus, est le plus fin.",
    keep: "Bouchon bien fermé, à l'abri de la lumière et de la chaleur. Il fonce en vieillissant.",
    note: {
      title: "À la fabrique",
      text: "Dans une nhà thùng de Dương Đông, le patron a ouvert le robinet d'une cuve pour me faire goûter le premier jus. Une goutte sur le dos de la main a suffi. Fais pareil en boutique si on te laisse : un bon nước mắm finit rond, pas âpre.",
      signature: "Phú Quốc, janvier 2025",
    },
    record: { place: "nhà thùng de Dương Đông, Phú Quốc", date: "12 janvier 2025" },
    drawing: {
      alt: "Planche de naturaliste montrant deux anchois découpés et collés sur papier ancien : en haut une gravure coloriée avec sa notice imprimée « L'anchois ordinaire… De la Méditerranée », en bas un second anchois annoté à la plume ; en pied, la mention manuscrite « Engraulis encrasicholus L. (Europa in littoribus) ».",
      credit:
        "Cuvier, Le Règne animal, Poissons pl. 104 — Iconographia Zoologica, Université d'Amsterdam (domaine public)",
    },
    buy: {
      where:
        "Épiceries asiatiques. Cherche l'appellation Phú Quốc, protégée dans l'Union européenne depuis 2012, et le degré d'azote sur l'étiquette.",
      offers: [
        { product: "Bouteille de 500 ml, 30 °N", details: "Livraison en Île-de-France sous 24 h" },
        {
          product: "Phú Quốc, premier jus, 40 °N, 250 ml",
          details: "Expédition sous 48 h",
          note: "à goûter pur",
        },
        {
          product: "Bouteille de 1 l, pour la cuisine de tous les jours",
          details: "Livraison en Île-de-France sous 24 h",
        },
      ],
    },
    recipes: {
      "bun-cha": "La base de la sauce où l'on trempe tout.",
      "som-tam": "Pilé avec le citron vert et le sucre de palme, il sale la salade.",
      "pho-bo": "Le dernier assaisonnement du bouillon.",
    },
  },
  "sour-cassava-starch": {
    name: "Polvilho azedo",
    of: "du polvilho azedo",
    lede: "La fécule de manioc qu'on laisse aigrir, puis sécher au soleil. C'est elle qui fait gonfler le pão de queijo et craquer sa croûte.",
    peek: {
      substitute: "la fécule de manioc simple, en gonflant moins",
      where: "épiceries brésiliennes, rayon des farines",
    },
    making:
      "On râpe le manioc et on le lave à grande eau : la fécule se dépose au fond des bacs. Laissée sous une lame d'eau, elle fermente seule pendant plusieurs semaines et s'aigrit. On l'émiette ensuite sur des claies au soleil, les jiraus. C'est le soleil, plus que l'acidité, qui lui donne de gonfler au four sans gluten ni levure. On en fait surtout dans le sud du Minas Gerais et en Santa Catarina.",
    names: [
      { where: "Brésil", gloss: "« poudre aigre »" },
      { where: "Colombie", gloss: "« amidon aigre »" },
      { where: "Pays anglophones" },
    ],
    areas: {
      origin: "Origine du manioc : sud-ouest de l'Amazonie",
      made: "Polvilho azedo : sud du Minas Gerais",
      cauca: "Almidón agrio : Cauca, Colombie",
    },
    taste:
      "Une odeur aigrelette, presque de levain, qui s'efface à la cuisson. Il reste une croûte qui craque et une mie qui file.",
    uses: "Le pão de queijo du Minas, les biscoitos de polvilho (des couronnes soufflées et creuses, vendues en sachets sur les plages de Rio) et, en Colombie, le pandebono et le pandeyuca.",
    substitute:
      "La fécule de manioc ordinaire : le polvilho doce, ou la farine de tapioca des épiceries asiatiques. La pâte gonfle moins et la croûte est plus fine, mais le pão de queijo reste bon. Certains mêlent les deux, moitié-moitié.",
    season: "Toute l'année : c'est un produit sec.",
    choose:
      "Cherche le mot azedo sur le paquet : doce, c'est la fécule non fermentée. Il est blanc, en poudre fine qui crisse sous les doigts, avec une légère odeur aigre.",
    keep: "Dans un bocal fermé, au sec : des mois. S'il sent le moisi ou fait des grumeaux humides, jette-le.",
    note: {
      title: "À la polvilharia",
      text: "Près de Conceição dos Ouros, les claies couvraient tout un pré, chargées de blocs de fécule émiettés au soleil. Le fils du patron les retournait au râteau. « Sans soleil, pas de pão de queijo qui gonfle », m'a-t-il dit.",
      signature: "Conceição dos Ouros, juillet 2025",
    },
    record: {
      place: "polvilharia de Conceição dos Ouros, Minas Gerais",
      date: "22 juillet 2025",
    },
    drawing: {
      alt: "Gravure coloriée du manioc : arbrisseau aux feuilles palmées profondément découpées sur des pétioles rouges, grappes de petites fleurs vert pâle, tige noueuse et racines tubéreuses brunes, l'une coupée sur sa chair blanche ; détails numérotés de 1 à 5 (deux fleurs, le fruit, la graine, un tronçon de racine), légende « Manihot esculenta Crantz – Manioc », pl. 35.",
    },
    buy: {
      where:
        "Épiceries brésiliennes et latino-américaines, au rayon des farines : des sachets de 500 g ou 1 kg marqués « polvilho azedo ». Ne le confonds pas avec le polvilho doce, la fécule non fermentée.",
      offers: [
        {
          product: "Polvilho azedo du Minas, 1 kg",
          details: "Livraison en Île-de-France sous 24 h",
        },
        { product: "Polvilho azedo, sachet de 500 g", details: "Expédition sous 48 h" },
        {
          product: "Polvilho doce, 1 kg",
          details: "Livraison en Île-de-France sous 24 h",
          note: "pas fermenté : pour couper moitié-moitié",
        },
      ],
    },
    recipes: {
      "pao-de-queijo": "L'idéal à la place de la fécule simple : plus de croûte, une mie qui file.",
    },
  },
} satisfies IngredientSheetTexts;
