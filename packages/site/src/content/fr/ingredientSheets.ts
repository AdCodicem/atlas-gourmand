import type { IngredientSheetTexts } from "../ingredientSheetTexts";

/*
 * The encyclopedia's ingredient sheets in French — the journal's own words, by pantry ref.
 * Facts checked against sources (botanical references, encyclopedias, the trade's own sites), the
 * notes included: the journal reports, it never speaks as « je » (ADR 0014).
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
      title: "Son nom",
      text: "Ngò gai veut dire « la coriandre à épines », pour les dents qui bordent ses feuilles. À Porto Rico, son nom, recao, a donné le sien au recaíto, la pâte d'herbes qu'elle parfume.",
    },
    drawing: {
      alt: "Gravure coloriée de la coriandre longue : une rosette de longues feuilles lancéolées aux bords dentés d'épines, sur une racine pivotante, et une tige ramifiée portant des capitules verts ovoïdes cerclés de bractées épineuses ; détails numérotés de 1 à 5 (un capitule en fleur, une fleur, le fruit, un fragment de feuille et ses dents épineuses, un capitule dans ses bractées), légende « Eryngium foetidum L. — Coriandre longue », pl. 27.",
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
      "laab-moo":
        "Ses feuilles, sur l'assiette d'herbes et de légumes crus qui accompagne le laab.",
      "laab-kai": "Sur l'assiette de légumes crus qui l'accompagne, comme au laab de porc.",
      "laab-ped": "Ses feuilles, sur l'assiette crue servie avec le canard.",
      "laab-pa": "Sur l'assiette d'herbes et de légumes crus, avec le poisson.",
      "laab-tao-hu": "Ses feuilles, sur l'assiette crue servie à côté.",
      "laab-ngua": "Sur l'assiette d'herbes et de légumes crus, à côté du bœuf.",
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
      text: "Dans le Sud du Viêt Nam, le húng quế arrive en bouquet entier sur l'assiette d'herbes du phở, et chacun l'effeuille dans son bol. Son goût anisé tient surtout à l'estragole, la molécule de l'estragon.",
    },
    drawing: {
      alt: "Gravure coloriée du basilic thaï : un pied touffu aux tiges pourpres et aux feuilles lancéolées vert sombre, couronné d'épis serrés de bractées violettes et de fleurs roses, ses racines en bas ; détails numérotés de 1 à 4 (une fleur, un calice, quatre graines, un tronçon de tige carrée), légende « Ocimum basilicum var. thyrsiflorum (L.) Benth. — Basilic thaï », pl. 28.",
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
      "Verte et citronnée. Certains lui trouvent un goût de savon : une étude de 2012 en relie une part à une variante d'un récepteur olfactif, OR6A2, sensible aux aldéhydes.",
    uses: "Toujours crue, ajoutée au dernier moment : la chaleur l'éteint. Au Pérou, où on l'appelle culantro, elle parfume le ceviche.",
    substitute: "Le [[culantro|ngò gai]], plus puissant : diviser la dose par deux.",
    season:
      "Toute l'année. Au jardin, au printemps et à l'automne : la chaleur la fait monter en graines.",
    choose: "Une botte d'un vert vif, sans feuilles jaunies ni tiges molles.",
    keep: "Tiges dans un verre d'eau, sous un sac, au réfrigérateur : jusqu'à deux semaines. Séchée ou congelée, elle perd son parfum.",
    note: {
      title: "Au comptoir",
      text: "À Hanoï, la coriandre, rau mùi, garnit le phở d'office : un bol sans coriandre se commande « không rau mùi ».",
    },
    drawing: {
      alt: "Gravure coloriée de la coriandre : un pied aux feuilles basses larges et lobées, aux feuilles hautes finement découpées, portant des ombelles de petites fleurs blanc rosé et quelques fruits ronds, sur une racine pivotante ; détails numérotés de 1 à 5 (une fleur de profil, une fleur vue de dessus, une étamine, le fruit, le fruit coupé en deux), légende « Coriandrum sativum L. — Coriandre », pl. 29.",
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
      "laab-moo": "Avec la menthe et la ciboule, l'une des herbes du laab.",
      "laab-kai": "Avec la menthe, la ciboule et le combava, sur le poulet.",
      "laab-ped": "Avec la menthe, la ciboule et le combava, sur le canard.",
      "laab-pa": "Avec la menthe et la ciboule, sur le poisson tiédi.",
      "laab-tao-hu": "Avec la menthe et la ciboule, sur le tofu frit.",
      "laab-ngua": "Avec la menthe et la ciboule, sur le bœuf haché.",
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
    uses: "Émincée crue sur le phở, en rondelles dans le laab. Le blanc, plus piquant, se fait aussi revenir comme un oignon.",
    substitute: "La cébette, ou le vert des oignons nouveaux.",
    season: "Toute l'année, avec un pic du printemps à l'automne.",
    choose: "Des feuilles fermes et bien vertes, un blanc net, sans partie visqueuse.",
    keep: "Une semaine au réfrigérateur, dans un sac. Racines dans un verre d'eau, elle repousse.",
    note: {
      title: "Son nom",
      text: "Fistulosum, en latin, veut dire « en forme de tuyau » : ses feuilles et ses hampes sont creuses. Dans le Nord du Viêt Nam, on dit plutôt hành hoa que hành lá.",
    },
    drawing: {
      alt: "Gravure coloriée de la ciboule : une touffe de trois bulbes blancs allongés sur leurs racines, de longues feuilles creuses, l'une coupée net sur son tube, et une hampe portant une ombelle ronde de fleurs crème ; détails numérotés de 1 à 4 (une fleur, une étamine, un tronçon de feuille creuse, des graines noires), légende « Allium fistulosum L. — Ciboule », pl. 30.",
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
      "pho-bo": "Émincée sur le bol, au dernier moment.",
      "laab-moo": "En rondelles dans le laab, avec la menthe et la coriandre.",
      "laab-kai": "En rondelles, avec les autres herbes, au dernier moment.",
      "laab-ped": "En rondelles, avec la menthe, la coriandre et le combava.",
      "laab-pa": "Émincée, sur le poisson, au dernier moment.",
      "laab-tao-hu": "En rondelles dans le laab de tofu, avec les herbes.",
      "laab-ngua": "En rondelles, mêlée au bœuf avec les herbes.",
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
        "Arbre toujours vert, de 8 à 15 m. Son fruit est une étoile de six à huit branches, le plus souvent huit, chacune portant une graine.",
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
    uses: "Infusée dans le bouillon du phở, souvent grillée à sec avant. Elle entre aussi dans le cinq-épices chinois.",
    substitute:
      "Des graines d'anis vert ou de fenouil, plus discrètes, enfermées dans une mousseline.",
    season:
      "Deux récoltes au Viêt Nam : la grande, de juillet à octobre ; la petite, le hồi tứ quý, de janvier à mars. Séchée, on la trouve toute l'année.",
    choose:
      "Des étoiles entières, brun-rouge, à huit branches régulières. L'acheter au rayon alimentaire : sa cousine japonaise, Illicium anisatum, est toxique et ne se distingue pas à l'œil une fois sèche.",
    keep: "Un an dans un bocal fermé, à l'abri de la lumière. Moulue, elle s'évente en quelques mois.",
    note: {
      title: "Huit branches",
      text: "Lạng Sơn, à la frontière chinoise, porte environ 70 % des forêts de badiane du Viêt Nam, et sa badiane y est protégée par une indication géographique.",
    },
    drawing: {
      alt: "Gravure coloriée de l'anis étoilé : rameau aux feuilles lancéolées vert sombre et deux fleurs roses à cramoisies, grande étoile brun-rouge à huit branches en bas, deux d'entre elles ouvertes sur leur graine ; détails numérotés de 1 à 6 (fleur vue de dessus, étamine, anneau des carpelles, follicule, graine, graine en coupe), légende « Illicium verum Hook. f. — Badianier de Chine — anis étoilé », planche 31.",
    },
    buy: {
      where:
        "Épiceries asiatiques et magasins d'épices. Préférer les étoiles entières à la poudre.",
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
    recipes: { "pho-bo": "Ajoutée au bouillon pour sa dernière demi-heure." },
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
    substitute: "La cannelle de Ceylan, plus douce : en prévoir un peu plus.",
    season: "Épice sèche, disponible toute l'année.",
    choose:
      "Un bâton épais, d'une seule couche, dur et très odorant. La cannelle de Ceylan, elle, s'enroule en fines couches friables.",
    keep: "Un an ou deux en bâtons, dans un bocal fermé. Riche en coumarine, elle se dose : pas de grosses quantités tous les jours.",
    note: {
      title: "Văn Yên",
      text: "Le district de Văn Yên, dans la province de Yên Bái, est l'un des grands bassins de la cannelle du Viêt Nam : les fagots d'écorce y sèchent au bord des routes. Depuis 2010, le quế Văn Yên est une indication géographique.",
    },
    drawing: {
      alt: "Gravure coloriée de la casse de Chine : à gauche, un rameau aux longues feuilles luisantes à trois nervures et une panicule de petites fleurs jaune-vert ; à droite, un tronçon de jeune tronc coupé net, son écorce gris-brun piquée de lenticelles incisée de deux entailles circulaires et d'une entaille en long, une bande d'écorce soulevée qui se recourbe sur sa face intérieure brun-roux au-dessus du bois clair mis à nu ; en bas à droite, trois bâtons d'écorce séchée roulée des deux bords ; détails numérotés de 1 à 4 (une fleur, une fleur coupée en long, le fruit noir dans sa cupule, un bâton coupé en travers), légende « Cinnamomum cassia (L.) J.Presl — Cannelle de Chine », pl. 32.",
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
      { where: "Nord du Viêt Nam" },
      { where: "Chine", gloss: "« fruit d'herbe »" },
      { where: "France" },
    ],
    areas: { origin: "Origine : Yunnan et hautes terres du nord du Viêt Nam" },
    taste:
      "Fumé, résineux, avec une fraîcheur presque mentholée. Rien à voir avec la cardamome verte.",
    uses: "Écrasée, parfois grillée à sec avant, puis plongée dans le bouillon du phở avec [[star-anise|la badiane]] et [[cinnamon-stick|la cannelle]].",
    substitute: "La cardamome noire de l'Inde, Amomum subulatum, plus petite et fumée elle aussi.",
    season: "Récoltée à l'automne et séchée au feu sur place. Sèche, on la trouve toute l'année.",
    choose:
      "Des fruits entiers, durs, brun foncé, avec une nette odeur de fumée. La cardamome noire indienne a des gousses plus petites.",
    keep: "Un an entière, en bocal fermé. L'ouvrir au dernier moment.",
    note: {
      title: "L'odeur du feu",
      text: "Dans les montagnes de Lào Cai, autour de Sa Pa, le thảo quả pousse sous la forêt et sèche au-dessus d'un feu de bois : de là vient son odeur de fumée.",
    },
    drawing: {
      alt: "Gravure coloriée de la cardamome noire : une touffe de tiges feuillées aux longues feuilles lancéolées, dressées sur un gros rhizome noueux et ses racines ; à son pied, un épi de fleurs jaunes et une grappe serrée de fruits rouges ; détails numérotés de 1 à 5 (une fleur grossie au large labelle jaune strié de rouge, un fruit frais coupé en travers montrant ses trois loges pleines de graines brunes, une graine grossie, le fruit séché brun foncé ridé en long avec son court pédoncule, un fruit séché ouvert sur ses graines), légende « Lanxangia tsao-ko (Crevost & Lemarié) M.F.Newman & Škorničk. — Cardamome noire », pl. 33.",
    },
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
    recipes: { "pho-bo": "Écrasée, elle donne au bouillon de Hanoï sa note fumée." },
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
      "Des anchois frais, les cá cơm, sont mêlés à du sel, environ trois parts de poisson pour une de sel. À Phú Quốc, ils fermentent douze à quinze mois dans de grandes cuves de bois cerclées de rotin, puis on soutire le jus.",
    names: [
      { where: "Viêt Nam", gloss: "« eau de poisson fermenté »" },
      { where: "France" },
      { where: "Thaïlande" },
      { where: "Laos" },
    ],
    areas: { origin: "Production : côtes du Viêt Nam, île de Phú Quốc" },
    taste: "Salé, profond, très umami, avec une odeur forte qui s'adoucit à la cuisson.",
    uses: "Il sale le bouillon du phở en fin de cuisson et fait la sauce du bún chả. En Thaïlande, on le pile dans le som tam.",
    substitute:
      "La sauce soja claire, pour une version sans poisson. Le goût change, le salé reste.",
    season: "Toute l'année : c'est une conserve.",
    choose:
      "Regarder le degré d'azote sur l'étiquette : plus il est haut, plus le nước mắm est riche ; 30 °N et plus annoncent un haut de gamme. Le nước mắm nhĩ, le premier jus, est le plus fin.",
    keep: "Bouchon bien fermé, à l'abri de la lumière et de la chaleur. Il fonce en vieillissant.",
    note: {
      title: "Phú Quốc",
      text: "Sur l'île de Phú Quốc, le nước mắm fermente dans de grandes cuves de bois, abritées dans les nhà thùng ; depuis 2012, son nom est une appellation d'origine protégée dans l'Union européenne, la première accordée à un produit vietnamien.",
    },
    drawing: {
      alt: "Gravure coloriée de l'anchois cá cơm : un petit poisson élancé vu de profil, le museau arrondi avançant au-dessus de la bouche, la longue mâchoire, l'œil très grand, le dos gris olive, une bande argentée le long du flanc, le ventre rosé garni de petites épines, la queue fourchue jaunâtre ; détails numérotés de 1 à 3 (la tête agrandie, une écaille, le poisson vu de dessus), légende « Stolephorus sp. — Anchois (cá cơm) », pl. 34.",
    },
    buy: {
      where:
        "Épiceries asiatiques. Chercher l'appellation Phú Quốc, protégée dans l'Union européenne depuis 2012, et le degré d'azote sur l'étiquette.",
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
      "laab-moo": "Au choix, à la place du padaek : plus net, moins profond.",
      "laab-kai": "Au choix, à la place du padaek, comme au laab de porc.",
      "laab-ped": "Au choix, à la place du padaek : plus net.",
      "laab-pa": "Au choix, à la place du padaek, pour saler le poisson.",
      "laab-ngua": "Au choix, à la place du padaek : plus net, moins profond.",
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
      "Chercher le mot azedo sur le paquet : doce, c'est la fécule non fermentée. Il est blanc, en poudre fine qui crisse sous les doigts, avec une légère odeur aigre.",
    keep: "Dans un bocal fermé, au sec : des mois. S'il sent le moisi ou fait des grumeaux humides, le jeter.",
    note: {
      title: "Le soleil",
      text: "Dans les polvilharias du Sud du Minas, la fécule fermente des semaines en bacs, puis sèche au soleil sur des claies : c'est ce séchage qui lui donne le pouvoir de gonfler au four. À Conceição dos Ouros, une loi du Minas Gerais a reconnu en 2025 l'intérêt économique et social de cette façon artisanale de faire le polvilho.",
    },
    drawing: {
      alt: "Gravure coloriée du manioc : arbrisseau aux feuilles palmées profondément découpées sur des pétioles rouges, grappes de petites fleurs vert pâle, tige noueuse et racines tubéreuses brunes, l'une coupée sur sa chair blanche ; détails numérotés de 1 à 5 (deux fleurs, le fruit, la graine, un tronçon de racine), légende « Manihot esculenta Crantz – Manioc », pl. 35.",
    },
    buy: {
      where:
        "Épiceries brésiliennes et latino-américaines, au rayon des farines : des sachets de 500 g ou 1 kg marqués « polvilho azedo ». Ne pas le confondre avec le polvilho doce, la fécule non fermentée.",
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
  padaek: {
    name: "Padaek",
    of: "du padaek",
    lede: "Le poisson fermenté du Laos : du poisson d'eau douce, du sel et du son de riz, tassés en jarre six mois ou plus. Il sale le laab et lui donne sa profondeur.",
    peek: {
      substitute: "le nuoc-mâm, plus net",
      where: "épiceries asiatiques, en bocal, cuit",
    },
    making:
      "De petits poissons d'eau douce — carpes de vase, gouramis —, ou des morceaux de plus gros, écaillés et vidés, sont salés, puis mêlés de son ou de balle de riz. On tasse le tout dans une jarre, sous une pierre bouillie, et on la ferme : il fermente au moins six mois, un an de préférence. Trois parts de poisson pour une de sel et une de son, près de 20 % de sel : c'est ce qui le garde sans froid. Dans la plaine centrale de la Thaïlande, le riz grillé remplace le son : le pla ra y est plus mou, d'un jaune soutenu.",
    names: [
      { where: "Laos" },
      { where: "Thaïlande" },
      { where: "Isan" },
      { where: "Cambodge", gloss: "« la pâte de poisson khmère »" },
    ],
    areas: {
      origin: "Padaek et pla ra : Laos et Isan",
      "pla-ra": "Pla ra : nord et centre de la Thaïlande",
      prahok: "Son cousin, le prahok : Cambodge",
    },
    taste:
      "Très odorant, salé, profond. Dosé juste, il transforme le plat et lui donne une profondeur que le nuoc-mâm ne remplace pas.",
    uses: "Au Laos, il sale le laab, les soupes de pousses de bambou, la sauce des nouilles qu'on roule dans une feuille de salade, et le tam mak hung, la salade de papaye verte, dont l'odeur se sent d'une pièce à l'autre. Avec les morceaux de poisson, rincer d'abord le son. En Isan, on verse son jus, le nam pla ra, dans le som tam.",
    substitute:
      "Le [[fish-sauce|nuoc-mâm]], plus net : le salé reste, la profondeur change. Sinon, une pâte d'anchois, sans vinaigre.",
    season:
      "Toute l'année en bocal. Au Laos, on le fait en saison sèche, vers avril, quand il risque moins de se gâter.",
    choose:
      "L'acheter cuit, et d'une marque d'origine connue : le poisson d'eau douce cru peut porter la douve du foie, un parasite lié au cancer des voies biliaires. Sur une étiquette thaïe, le jus cuit se lit น้ำปลาร้าต้มสุก, « jus de pla ra bouilli ». Si l'étiquette ne dit pas qu'il est cuit, le faire bouillir 5 min avant de s'en servir : le laab l'ajoute hors du feu.",
    keep: "Bocal bien fermé : son odeur porte loin. Salé à près de 20 %, il se garde sans froid ; au Laos, deux ans dans sa jarre.",
    drawing: {
      alt: "Gravure coloriée de la carpe de vase du Mékong : un petit poisson argenté de profil, au corps fuselé couvert de grandes écailles, à la queue fourchue et aux nageoires teintées de rose ; détails numérotés de 1 à 3 (la tête vue de dessous, sur sa petite bouche ; une écaille grossie ; un second poisson vu de dessus), légende « Henicorhynchus siamensis (Sauvage, 1881) — Carpe de vase du Mékong », planche 36.",
    },
    buy: {
      where:
        "Épiceries asiatiques, près des sauces de poisson : en bocal avec ses morceaux de poisson, sous le nom lao padaek ou thaï pla ra, ou en bouteille, le jus seul.",
      offers: [
        {
          product: "Nam pla ra cuit, bouteille de 400 ml",
          details: "Livraison en Île-de-France sous 24 h",
          note: "le jus, pour le laab",
        },
        {
          product: "Padaek cuit, morceaux de poisson, bocal de 450 g",
          details: "Livraison en Île-de-France sous 24 h",
        },
        {
          product: "Padaek de poisson d'eau douce, bocal de 250 g",
          details: "Expédition sous 48 h",
          note: "à faire bouillir 5 min avant usage",
        },
      ],
    },
    recipes: {
      "laab-moo": "Le sel et la profondeur du laab, ajouté hors du feu.",
      "laab-kai": "Ajouté avec le kheuang lap et le bouillon, il sale le hachis de poulet.",
      "laab-ped": "Le sel du laab de canard, ajouté hors du feu.",
      "laab-pa": "Du poisson fermenté pour saler le poisson frais, avec un peu de bouillon.",
      "laab-ngua": "Mêlé au bœuf haché, cru ou cuit : le sel et la profondeur du laab.",
    },
  },
  "banana-flower": {
    name: "Fleur de bananier",
    of: "de la fleur de bananier",
    familyLabel: "Musacées",
    lede: "Le bourgeon mâle qui pend au bout du régime de bananes. Au Laos, on l'émince cru dans le laab ; il faut le tailler dans l'eau citronnée, car il noircit à l'air.",
    peek: {
      substitute: "du chou, émincé très fin",
      where: "épiceries asiatiques, fraîche, surgelée ou en saumure",
    },
    botany: {
      habit:
        "Une herbe géante, la plus grande des plantes herbacées à fleurs : son tronc, souvent haut de 5 m, n'est qu'un faux-tronc, fait des gaines de ses feuilles serrées les unes dans les autres, et tout part d'une souche souterraine. Chaque faux-tronc ne donne qu'une inflorescence, puis meurt ; les rejets nés à son pied prennent la suite.",
      part: "Le bourgeon mâle, au bout du régime : de grandes bractées serrées comme un bouton de lotus, pourpres dehors, crème dedans, chacune abritant une rangée de petites fleurs. Les fleurs femelles, plus haut, ont donné les bananes.",
    },
    names: [
      { where: "Laos" },
      { where: "Thaïlande" },
      { where: "Viêt Nam", gloss: "« fleur de bananier »" },
      { where: "Philippines", gloss: "« cœur de bananier »" },
      { where: "Tamil Nadu", gloss: "« fleur de bananier »" },
      { where: "Bengale" },
    ],
    areas: {
      origin: "Premières cultures : Nouvelle-Guinée",
      eaten: "Fleur mangée : Asie du Sud-Est",
      "south-asia": "Mangée aussi : Inde du Sud, Sri Lanka, Bengale",
    },
    taste:
      "Crue, elle est astringente ; cuite, elle devient tendre et un peu sucrée. On la compare souvent à l'artichaut, pour sa pointe d'amertume.",
    uses: "Au Laos, émincée crue dans le laab et les sa du Nord, effilochée à la main dans les soupes et les ragoûts. En Thaïlande, crue avec les nam phrik, en salade ou en beignets ; au Viêt Nam, en salade avec le bún riêu ; aux Philippines, dans le kare-kare ; en Inde du Sud, en beignets, les vazhaipoo vadai. Pour la tailler : ôter les bractées dures jusqu'au cœur couleur crème, puis l'émincer finement depuis la pointe, directement dans un bol d'eau froide additionnée de jus de citron vert ou d'un peu de sel. L'égoutter et la presser au moment de servir.",
    substitute: "Du chou blanc ou rouge, émincé très fin.",
    season:
      "Toute l'année en épicerie. En Thaïlande, elle se fait rare par moments, surtout en saison chaude.",
    choose:
      "Une fleur ferme et lourde, ses bractées pourpres couvertes d'une fine pruine. Au Laos, on préfère la longue fleur verte, qui ne noircit pas à la coupe, à la pourpre, moins chère, qui noircit très vite.",
    keep: "Entière et au frais, jusqu'au dernier moment : une fois coupée, elle noircit vite. Émincée, elle attend dans son eau citronnée.",
    note: {
      title: "Le nom",
      text: "En lao, ປີ (pī) nomme la fleur du bananier, mais aussi la flèche qui coiffe un stupa, et l'année.",
    },
    drawing: {
      alt: "Gravure coloriée du bananier : une hampe verte courbée portant des mains de bananes vertes et, en dessous, le gros bourgeon pourpre, deux bractées soulevées sur leurs rangées de fleurs crème ; détails numérotés de 1 à 5 (une bractée ouverte sur sa rangée de fleurs, une fleur, le bourgeon coupé en long sur ses bractées emboîtées, une banane coupée en travers, le bananier entier avec son régime et son bourgeon), et un tronçon de banane verte ; légende « Musa × paradisiaca L. — Bananier », pl. 37.",
    },
    buy: {
      where:
        "Épiceries asiatiques et tropicales : entière au rayon des légumes frais, ou émincée, surgelée ou en saumure.",
      offers: [
        { product: "Fleur entière, 400 à 600 g", details: "Livraison en Île-de-France sous 24 h" },
        { product: "Fleur émincée, surgelée, sachet de 500 g", details: "Retrait en boutique" },
        {
          product: "Fleur en saumure, bocal de 540 g",
          details: "Livraison en Île-de-France sous 24 h",
          note: "à rincer avant",
        },
      ],
    },
    recipes: {
      "laab-moo": "Crue, émincée fine, ajoutée avec les herbes : une marque du Nord.",
      "laab-kai": "De même, crue, avec les herbes, au dernier moment.",
      "laab-ped": "Crue, avec les herbes et le combava, au dernier moment.",
      "laab-tao-hu": "Crue, émincée fine, avec les herbes, comme au laab de porc.",
      "laab-ngua": "Crue, émincée fine, mêlée au bœuf avec les herbes.",
    },
  },
  maroilles: {
    name: "Maroilles",
    of: "du maroilles",
    lede: "Le fromage carré de la Thiérache, à pâte molle et croûte lavée rouge-orangé : une odeur de cave qui porte loin, une pâte douce et à peine salée.",
    peek: {
      substitute: "un rollot ou un munster, croûte lavée aussi",
      where: "rayon fromages, en boîte ou à la coupe",
    },
    making:
      "Un fromage au seul lait de vache — cru, thermisé ou pasteurisé —, fait et affiné dans l'aire de l'appellation. On emprésure le lait entre 32 et 38 °C, on découpe le caillé en cubes et on le moule dans des moules carrés, en le retournant au moins trois fois pendant qu'il s'égoutte. Salé au sel sec ou en saumure, il ressuie deux jours au moins, puis descend en cave, humide et fraîche (9 à 16 °C). On l'y brosse ou on le lave à l'eau salée, souvent ensemencée du ferment du rouge, Brevibacterium linens : c'est lui qui colore la croûte. Quatre formats : le maroilles (12,5 à 13 cm de côté, 5 semaines d'affinage au moins), le sorbais (12 à 12,5 cm, 4 semaines), le mignon (11 à 11,5 cm, 4 semaines) et le quart (8 à 8,5 cm, 3 semaines).",
    names: [
      {
        where: "Nord et Aisne",
        gloss: "l'autre nom de l'appellation, déjà chez Savary des Brûlons en 1723",
      },
    ],
    areas: {
      origin: "Aire de l'AOP : la Thiérache, entre Nord et Aisne",
    },
    taste:
      "Une odeur soutenue de cave, de brique humide et de sous-bois, un peu ammoniaquée. En bouche, une pâte lactée, à peine salée, avec une pointe d'acidité et d'amertume, de la noisette et une note d'ail. Jeune, il garde un cœur crayeux ; plus affiné, il devient souple jusqu'au centre, et plus fort.",
    uses: "Fondu, il fait la flamiche, la tarte au maroilles et la goyère ; en sauce, il nappe un filet mignon ou un lapin rôti. Cru, il finit le repas, avec une bière. Son caillé frais, mêlé d'herbes et d'épices, donne la boulette d'Avesnes ; lavé des mois à l'eau salée, le vieux-lille.",
    substitute:
      "Un autre fromage de vache à croûte lavée : le rollot, de la même famille, ou un munster, affiné au même ferment du rouge. La flamiche garde son fondant, un peu moins son goût de cave.",
    season: "Toute l'année.",
    choose:
      "Une croûte rouge-orangé, homogène, plus ou moins humide, et une pâte souple sous le doigt. Le format est écrit après le nom : sorbais, mignon ou quart. Un cœur encore crayeux dit un fromage jeune ; souple jusqu'au centre, il est plus affiné, et plus fort.",
    keep: "Au réfrigérateur, entre 2 et 6 °C, dans sa boîte, elle-même enfermée dans une boîte hermétique : son odeur gagne tout. Le sortir une demi-heure avant de le servir.",
    note: {
      title: "Le jugement de 1955",
      text: "Vingt et un ans avant le décret de 1976, un jugement du tribunal de Château-Thierry, le 17 juillet 1955, posait déjà que ce fromage tire sa valeur « du cru du lait, de la flore bactérienne particulière à la région, des caves d'affinage spéciales à son sous-sol ». Le cahier des charges de l'appellation le cite toujours.",
    },
    drawing: {
      alt: "Planche d'encyclopédie ancienne, gravure coloriée : un maroilles entier, carré, sa croûte rouge-orangé luisante marquée des claies, une part taillée dans un côté et posée à côté, sur sa pâte crème piquée de quelques trous ; dessous, quatre carrés de tailles décroissantes, leurs côtés notés à la main : 13 cm, 12,5 cm, 11,5 cm, 8,5 cm ; légende « Maroilles — Thiérache », pl. 38.",
    },
    buy: {
      where:
        "Au rayon fromages de tout supermarché, en boîte, du quart au maroilles entier ; à la coupe chez un fromager. Le format est écrit après le nom.",
      offers: [
        { product: "Maroilles AOP, mignon de 360 g", details: "Expédition sous 48 h, au frais" },
        {
          product: "Maroilles AOP, grand format de 750 g",
          details: "Expédition sous 48 h, au frais",
        },
        { product: "Maroilles AOP, quart de 180 g", details: "Expédition sous 48 h, au frais" },
      ],
    },
    recipes: {
      "flamiche-au-maroilles":
        "Le fromage de la flamiche : un mignon, en tranches, enfoncé dans la pâte levée.",
    },
  },
} satisfies IngredientSheetTexts;
