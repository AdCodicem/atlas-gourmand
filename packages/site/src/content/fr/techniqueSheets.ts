import type { TechniqueSheetTexts } from "../techniqueSheetTexts";

/** The gesture sheets in French — the journal's own words: the families' labels, then each sheet by id. */
export const techniqueSheets = {
  families: {
    cut: "Couper",
    cook: "Cuire",
    bind: "Lier et émulsionner",
    pound: "Piler et broyer",
    keep: "Fermenter et conserver",
  },
  sheets: {
    /* ----- cut ----- */
    julienne: {
      name: "Julienne",
      sub: "1 à 2 mm × 4 à 5 cm",
      lede: "Des bâtonnets fins comme des allumettes, tous de la même taille : ils cuisent ensemble et croquent pareil.",
      peek: {
        tool: "un couteau d'office, une mandoline",
        measure: "1 à 2 mm de côté, 5 cm de long",
      },
      names: [
        { where: "Chine", gloss: "couper en fils" },
        { where: "Japon", gloss: "la coupe en mille" },
        { where: "Viêt Nam", gloss: "trancher en fils" },
      ],
      steps: [
        "Couper le légume en tronçons de 5 cm.",
        "Retirer une fine tranche sur un côté, pour qu'il tienne à plat.",
        "Le tailler en plaques de 1 à 2 mm d'épaisseur, au couteau ou à la mandoline.",
        "Empiler trois ou quatre plaques.",
        "Les détailler en bâtonnets de la même largeur.",
      ],
      trap: "Des plaques d'épaisseur inégale donnent des bâtonnets inégaux : les fins cuisent avant les gros. Régler l'épaisseur sur la plaque, pas sur le bâtonnet.",
      tools: [
        {
          name: "Couteau d'office ou éminceur",
          note: "bien affûté : une lame émoussée écrase la carotte au lieu de la trancher",
        },
        { name: "Mandoline", note: "pour les plaques, avec le protège-doigts" },
      ],
      record: {
        measure: "1 à 2 mm × 4 à 5 cm",
        tool: "couteau d'office, mandoline",
      },
      note: {
        title: "Sans planche",
        text: "Au Laos comme en Thaïlande, la papaye verte se taille souvent dans la main : la chair est entaillée de petits coups serrés, puis rabotée au couteau. Une râpe à julienne fait le même travail, sans risque pour les doigts.",
      },
      which: "avec une julienne",
      recipes: {
        "som-tam": { role: "La papaye verte, en julienne grossière, avant le pilon." },
        "bun-cha": { role: "La papaye verte et la carotte des pickles, en lamelles fines." },
      },
    },
    brunoise: {
      name: "Brunoise",
      sub: "dés de 1 à 2 mm",
      lede: "La julienne recoupée en travers : des dés minuscules qui fondent dans une sauce ou une farce sans jamais se montrer.",
      peek: { tool: "un couteau d'office bien affûté", measure: "dés de 1 à 2 mm" },
      names: [
        { where: "Japon", gloss: "la coupe en miettes" },
        { where: "Espagne", gloss: "haché fin" },
      ],
      steps: [
        "Tailler d'abord une [[julienne|julienne]] de 1 à 2 mm.",
        "Rassembler les bâtonnets en fagot serré, bien alignés.",
        "Les recouper en travers tous les 1 à 2 mm : chaque coupe donne une rangée de petits dés.",
      ],
      trap: "Hacher en tous sens pour aller plus vite : les dés écrasés rendent leur eau et ne se ressemblent plus. Une brunoise se coupe, elle ne se hache pas.",
      tools: [{ name: "Couteau d'office ou éminceur", note: "la pointe guide, le talon tranche" }],
      record: {
        measure: "dés de 1 à 2 mm",
        tool: "couteau d'office",
      },
      which: "avec une brunoise",
    },
    macedoine: {
      name: "Macédoine",
      sub: "dés de 4 à 5 mm",
      lede: "Des dés de la taille d'un petit pois : assez gros pour garder leur forme à la cuisson, assez petits pour tenir à plusieurs dans une cuillère.",
      peek: { tool: "un couteau d'office ou de chef", measure: "dés de 4 à 5 mm" },
      names: [
        { where: "Japon", gloss: "la coupe en dés à jouer" },
        { where: "Chine", gloss: "couper en dés" },
      ],
      steps: [
        "Tailler le légume en tranches de 4 à 5 mm.",
        "Recouper chaque tranche en bâtonnets de la même largeur.",
        "Recouper les bâtonnets en travers : des dés réguliers, tous de même côté.",
      ],
      trap: "Mêler les chutes aux dés : les morceaux arrondis cuisent à leur rythme. Les réserver pour un bouillon.",
      tools: [{ name: "Couteau de chef ou d'office" }],
      record: {
        measure: "dés de 4 à 5 mm",
        tool: "couteau de chef",
      },
      which: "avec une macédoine",
    },
    mirepoix: {
      name: "Mirepoix",
      sub: "dés de 1 à 1,5 cm",
      lede: "Oignon, carotte et céleri en gros dés : la base aromatique d'un fond ou d'un braisé, qu'on ne voit plus à la fin.",
      peek: {
        tool: "un couteau de chef",
        measure: "dés de 1 à 1,5 cm, sans chercher la régularité",
      },
      names: [
        { where: "Italie", gloss: "le même trio, revenu à l'huile" },
        { where: "Louisiane", gloss: "oignon, céleri et poivron" },
      ],
      steps: [
        "Éplucher l'oignon et la carotte.",
        "Effiler le céleri.",
        "Les tailler en dés de 1 à 1,5 cm : plus la cuisson est longue, plus les dés peuvent être gros.",
        "Les faire suer sans coloration pour un fond clair, rissoler pour un fond brun.",
      ],
      trap: "Couper trop fin pour une cuisson longue : les dés se défont et troublent le fond.",
      tools: [
        {
          name: "Couteau de chef",
          note: "une grande lame dont la pointe ne quitte pas la planche",
        },
      ],
      record: {
        measure: "dés de 1 à 1,5 cm",
        tool: "couteau de chef",
      },
      which: "avec une mirepoix",
    },
    paysanne: {
      name: "Paysanne",
      sub: "plaquettes de 1 cm, 1 à 2 mm d'épaisseur",
      lede: "De fines plaquettes d'un centimètre de côté : la coupe des soupes de légumes, qui cuisent vite et se mangent à la cuillère.",
      peek: { tool: "un couteau d'office", measure: "1 cm de côté, 1 à 2 mm d'épaisseur" },
      names: [
        { where: "Japon", gloss: "la coupe en feuille de ginkgo" },
        { where: "Japon", gloss: "la coupe en bandelette" },
      ],
      steps: [
        "Tailler le légume en bâtonnets de 1 cm de section.",
        "Recouper chaque bâtonnet en fines plaquettes de 1 à 2 mm.",
        "Pour un légume rond : le couper en quatre dans la longueur, puis l'émincer en quartiers fins.",
      ],
      trap: "Des plaquettes trop épaisses : la soupe cuit plus longtemps et les légumes tendres s'effondrent avant les autres.",
      tools: [{ name: "Couteau d'office" }],
      record: {
        measure: "1 cm × 1 à 2 mm",
        tool: "couteau d'office",
      },
      which: "avec une paysanne",
    },
    "roll-cut": {
      name: "Coupe roulée en biseau",
      sub: "gǔn dāo kuài, rangiri",
      lede: "Un biseau, un quart de tour, un biseau : des morceaux irréguliers aux faces nombreuses, qui cuisent vite et prennent la sauce.",
      peek: {
        tool: "un couteau de chef ou un couperet chinois",
        measure: "morceaux de 2 à 3 cm, biseau à 45°",
      },
      names: [
        { where: "Chine", gloss: "les morceaux au couteau qui roule" },
        { where: "Japon", gloss: "la coupe en désordre" },
      ],
      steps: [
        "Poser le légume en travers de la planche.",
        "Couper son extrémité en biseau, la lame à 45°.",
        "Le faire rouler d'un quart de tour vers soi, sans changer l'angle de la lame.",
        "Couper à nouveau 2 à 3 cm plus loin : chaque morceau a deux faces obliques qui se croisent.",
        "Continuer jusqu'au bout, toujours du même quart de tour.",
      ],
      trap: "Changer d'angle en cours de route : les morceaux n'ont plus la même taille, ni la même cuisson.",
      tools: [
        {
          name: "Couteau de chef ou couperet chinois",
          note: "le couperet a la largeur qu'il faut pour ramasser les morceaux",
        },
      ],
      record: {
        measure: "2 à 3 cm, biseau à 45°",
        tool: "couperet chinois",
      },
      note: {
        title: "Le couperet",
        text: "En cuisine chinoise, le couperet, càidāo, sert à tout : couper, écraser l'ail du plat de la lame, ramasser sur la planche. La coupe roulée s'y fait en tournant le légume de la paume entre deux coups.",
      },
      which: "avec une coupe roulée",
    },
    mince: {
      name: "Ciseler",
      sub: "l'oignon, l'échalote, les herbes",
      lede: "Tailler un oignon ou une échalote en tout petits dés sans l'écraser, ou des herbes en fines lanières sans les meurtrir.",
      peek: { tool: "un couteau d'office bien affûté", measure: "dés de 2 à 3 mm" },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis : sur une planche, la main gauche tient une demi-échalote par-dessus, sa racine gardée, la droite la tranche en travers au couteau d'office ; de petits dés roses tombent devant la lame. Notes manuscrites : garder la racine ; 2 à 3 mm.",
      },
      names: [
        { where: "Japon", gloss: "la coupe en miettes" },
        { where: "Espagne", gloss: "hacher" },
      ],
      steps: [
        "Couper l'échalote en deux dans la hauteur.",
        "La poser à plat en gardant la racine : c'est elle qui tient les couches.",
        "L'entailler dans la longueur tous les 2 à 3 mm, sans aller jusqu'à la racine.",
        "Faire deux ou trois entailles à l'horizontale, la main à plat dessus.",
        "Trancher en travers : les petits dés tombent tout seuls.",
        "Pour des herbes : rouler les feuilles en cigare, puis les trancher finement.",
      ],
      trap: "Une lame émoussée : elle écrase au lieu de trancher, l'échalote pleure son jus et devient âcre.",
      tools: [{ name: "Couteau d'office", note: "affûté de frais, c'est tout le geste" }],
      record: {
        measure: "dés de 2 à 3 mm",
        tool: "couteau d'office",
      },
      which: "où l'on cisèle",
      recipes: {
        "laab-moo": { role: "La menthe et la coriandre, ciselées au dernier moment." },
        "laab-kai": { role: "La menthe et la coriandre, ciselées juste avant de servir." },
        "laab-ped": { role: "La menthe, la coriandre et le combava, ciselés au dernier moment." },
        "laab-pa": { role: "La menthe et la coriandre, ciselées sur le poisson tiédi." },
        "laab-tao-hu": { role: "La menthe et la coriandre, ciselées au dernier moment." },
        "laab-ngua": { role: "La menthe et la coriandre, ciselées juste avant de servir." },
        moussaka: { role: "L'oignon de la sauce à la viande, en tout petits dés." },
      },
    },
    "slice-thin": {
      name: "Émincer",
      sub: "en tranches fines et régulières",
      lede: "Des tranches fines et toutes de la même épaisseur : la coupe la plus courante, et celle qui pardonne le moins.",
      peek: { tool: "un couteau d'office, une mandoline", measure: "tranches de 2 à 3 mm" },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis : sur une planche, la main gauche en griffe tient des ciboules, la droite les émince au couteau, la lame contre les phalanges ; des rondelles vertes tombent devant, une ciboule entière attend en haut. Notes manuscrites : main en griffe ; 2 à 3 mm.",
      },
      names: [
        { where: "Japon", gloss: "la coupe fine" },
        { where: "Viêt Nam", gloss: "trancher en lamelles" },
        { where: "Chine", gloss: "couper en tranches" },
      ],
      steps: [
        "Poser le légume à plat.",
        "S'il roule, retirer une fine tranche pour lui faire une assise.",
        "Replier le bout des doigts en griffe : la lame glisse contre les phalanges, jamais contre les ongles.",
        "Avancer la main de 2 à 3 mm à chaque coupe, d'un mouvement régulier.",
      ],
      trap: "Regarder le couteau plutôt que la main qui guide : c'est elle qui fait l'épaisseur.",
      tools: [
        { name: "Couteau d'office ou éminceur" },
        { name: "Mandoline", note: "pour des tranches très fines et toutes pareilles" },
      ],
      record: {
        measure: "2 à 3 mm",
        tool: "couteau d'office",
      },
      which: "où l'on émince",
      recipes: {
        "pho-bo": { role: "La ciboule, émincée en biais, sur le bouillon." },
        ceviche: { role: "L'oignon rouge, en lamelles très fines." },
        "laab-moo": { role: "Les échalotes, émincées finement." },
        "laab-kai": { role: "Les échalotes, émincées finement, avec les herbes." },
        "laab-ped": { role: "Les échalotes, émincées finement." },
        "laab-pa": { role: "La ciboule, émincée au dernier moment." },
        "laab-tao-hu": { role: "Les échalotes, émincées finement." },
        "laab-ngua": { role: "Les échalotes, émincées finement." },
      },
    },
    "slice-against-grain": {
      name: "Trancher contre le fil",
      sub: "le bœuf cru du bò tái",
      lede: "Couper la viande en travers de ses fibres : des tranches qui fondent sous la dent au lieu de résister.",
      peek: {
        tool: "un couteau de chef bien affûté",
        measure: "1 à 2 mm, la lame en travers des fibres",
      },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis : sur une planche de bois, une main tient une pièce de bœuf cru, l'autre la tranche au couteau de chef, la lame en travers des fibres, une flèche le long de la lame ; des tranches fines retombent en éventail devant elle. Notes manuscrites : la lame en travers des fibres ; 1 à 2 mm.",
      },
      names: [
        { where: "Viêt Nam", gloss: "trancher en travers de la fibre" },
        { where: "Espagne", gloss: "contre la fibre" },
      ],
      steps: [
        "Repérer le sens des fibres : de fines lignes parallèles à la surface de la viande.",
        "Pour du bœuf cru, passer la pièce vingt minutes au congélateur : raffermie, elle se tranche plus fin.",
        "Poser la lame perpendiculaire aux fibres.",
        "Trancher d'un seul mouvement, sans scier, à 1 ou 2 mm.",
      ],
      trap: "Trancher dans le sens des fibres : chaque tranche garde des fils entiers, et le bouillon le plus brûlant n'y changera rien.",
      tools: [
        {
          name: "Couteau de chef ou couteau à trancher",
          note: "long et affûté, pour couper d'un trait",
        },
      ],
      record: {
        measure: "1 à 2 mm",
        tool: "couteau à trancher",
      },
      which: "où l'on tranche contre le fil",
      recipes: {
        "pho-bo": { role: "Le gîte de bœuf cru du bò tái, que le bouillon saisit dans le bol." },
      },
    },
    "hand-chop": {
      name: "Hacher au couteau",
      sub: "viande ou poisson crus, au couperet",
      lede: "Hacher au couperet la viande ou le poisson crus, en repliant sans cesse le hachis sur lui-même : il reste grossier et aéré, ce que le hachoir ne donne pas.",
      peek: { tool: "un couperet et un billot de bois", measure: "5 à 10 min, grossier et aéré" },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis : sur un billot de bois rond, deux mains hachent en cadence, un couperet dans chacune, un tas de viande grossièrement hachée ; une flèche courbe montre le hachis replié du plat de la lame et le quart de tour du billot. Notes manuscrites : replier, tourner d'un quart ; grossier et aéré.",
      },
      names: [
        { where: "Laos", gloss: "hacher en petits morceaux, surtout la viande" },
        { where: "Thaïlande", gloss: "frapper de la lame, à coups serrés et répétés" },
        { where: "Viêt Nam" },
      ],
      steps: [
        "Tailler la viande ou le poisson en lamelles, ou en dés de moins d'1 cm.",
        "Les poser sur un billot de bois.",
        "Hacher au couperet bien affûté, d'un bord du tas à l'autre.",
        "Du plat de la lame, replier le hachis sur lui-même.",
        "Tourner le billot d'un quart de tour, et hacher de nouveau.",
        "Recommencer 5 à 10 min, jusqu'à un hachis grossier et aéré : il se sent sous la lame, et s'entend.",
        "S'il y en a beaucoup, le hacher en plusieurs fois, par petits tas : ça va plus vite.",
      ],
      trap: "Le robot lancé d'un coup : la viande tourne en bouillie. S'il faut s'en servir, par à-coups, et pas plus loin qu'un hachis grossier.",
      tools: [
        { name: "Couperet", note: "lourd et affûté ; à défaut, un grand couteau" },
        { name: "Billot de bois", note: "au Laos, posé par terre" },
      ],
      record: {
        measure: "5 à 10 min, grossier et aéré",
        tool: "couperet, billot de bois",
      },
      note: {
        title: "Au ras du sol",
        text: "Au Laos, la planche à hacher, le khiang, a souvent des pieds et se pose par terre : on hache assis sur un tabouret bas, ou sur la dernière marche du seuil. Pour les fêtes, les hommes aident à couper et à hacher la viande du laab.",
      },
      which: "où l'on hache au couteau",
      recipes: {
        "laab-moo": {
          role: "Le porc, en lamelles puis au couperet, jusqu'au hachis grossier et aéré.",
        },
        "laab-kai": { role: "Le poulet, haché de même." },
        "laab-ped": { role: "La chair des magrets ; leur peau fond à part." },
        "laab-pa": { role: "Les filets de poisson, en repliant sans cesse le hachis." },
        "laab-tao-hu": { role: "Le tofu frit, haché gros, jamais en purée." },
        "laab-ngua": { role: "Le bœuf, haché au couperet, à manger cru ou cuit." },
      },
    },
    /* ----- cook ----- */
    "dry-toast": {
      name: "Griller à sec",
      sub: "épices, oignon, gingembre",
      lede: "Dans une poêle sans matière grasse, jusqu'à ce que ça embaume ou noircisse par endroits : le grillé donne aux plats leur profondeur.",
      peek: {
        tool: "une poêle épaisse, sans matière grasse",
        measure: "jusqu'à ce que ça embaume, noirci par endroits",
      },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis : dans une poêle en fonte sans matière grasse, une main remue à la spatule de bois des grains de riz gluant qui blondissent, un filet de fumée au-dessus ; des flèches pour le mouvement. Notes manuscrites : sans huile ; remuer sans arrêt.",
      },
      names: [
        { where: "Mexique", gloss: "griller jusqu'à noircir, sur le comal" },
        { where: "Viêt Nam", gloss: "torréfier à sec" },
        { where: "Thaïlande, Laos", gloss: "torréfier, d'où le khao khua" },
      ],
      steps: [
        "Faire chauffer la poêle à vide, à feu moyen, sans huile.",
        "Pour des épices, les verser et remuer sans arrêt une à deux minutes, jusqu'à ce qu'elles embaument.",
        "Pour l'oignon et le gingembre du phở, les poser coupés en deux, face contre le fond.",
        "Les laisser noircir sans y toucher.",
        "Les sortir aussitôt de la poêle : elle continue de cuire.",
      ],
      trap: "Partir faire autre chose : entre grillé et brûlé, il y a trente secondes. Une épice brûlée donne son amertume à tout le plat.",
      tools: [
        {
          name: "Poêle en fonte",
          note: "épaisse, elle répartit la chaleur ; à défaut, la flamme du gaz pour l'oignon",
        },
      ],
      record: {
        measure: "1 à 2 min pour une épice",
        tool: "poêle en fonte",
      },
      note: {
        title: "Le comal",
        text: "Au Mexique, les piments séchés passent sur le comal, la plaque de cuisson, le temps de s'assouplir et d'embaumer, retournés du bout des doigts. Quelques secondes de trop et ils brûlent : toute la sauce devient amère.",
      },
      which: "où l'on grille à sec",
      recipes: {
        "pho-bo": { role: "L'oignon et le gingembre, noircis avant d'entrer dans le bouillon." },
        "laab-moo": { role: "Le riz gluant, grillé à sec puis pilé : le khao khua." },
        "laab-kai": {
          role: "Le galanga, l'échalote, l'ail, les aubergines et le piment, grillés à sec pour le kheuang lap.",
        },
        "laab-ped": { role: "Le riz gluant, grillé à sec pour le khao khua." },
        "laab-pa": {
          role: "Le galanga, l'échalote, l'ail et les aubergines, noircis pour la pâte, et le riz du khao khua.",
        },
        "laab-tao-hu": { role: "Le riz gluant, grillé à sec puis pilé : le khao khua." },
        "laab-ngua": { role: "Le riz gluant, grillé à sec puis pilé : le khao khua." },
        "mole-poblano": { role: "Les piments séchés et les graines, grillés avant d'être broyés." },
      },
    },
    simmer: {
      name: "Frémir",
      sub: "de petites bulles, jamais l'ébullition",
      lede: "Quelques bulles qui montent sans se bousculer : la viande cuit sans durcir et le bouillon reste clair.",
      peek: { tool: "une marmite à fond épais", measure: "85 à 95 °C, quelques bulles en surface" },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis : sur la flamme du gaz, une grande marmite de bouillon doré où baignent des os, quelques bulles à la surface, un peu de vapeur ; au premier plan, une main tourne le bouton de la cuisinière, une flèche courbe pour le geste. Notes manuscrites : quelques bulles montent, une à une ; baisser aussitôt le feu.",
      },
      names: [
        { where: "Viêt Nam", gloss: "mijoter longtemps, les os surtout" },
        { where: "Japon", gloss: "le feu le plus doux" },
      ],
      steps: [
        "Porter le liquide à ébullition.",
        "Baisser aussitôt le feu.",
        "Chercher le réglage où quelques bulles montent, une à une, sans que la surface ne bouge.",
        "Couvrir à moitié s'il le faut.",
        "Vérifier de temps en temps : le feu dérive.",
      ],
      trap: "Laisser bouillir : la viande se rétracte et durcit, la graisse se mêle au liquide et le bouillon devient trouble.",
      tools: [
        { name: "Marmite à fond épais", note: "elle garde une chaleur égale pendant des heures" },
      ],
      record: {
        measure: "85 à 95 °C",
        tool: "marmite à fond épais",
      },
      which: "qui frémissent",
      recipes: {
        "pho-bo": { role: "Trois heures de frémissement pour le bouillon, pas une ébullition." },
        "mrouzia-tagine": {
          role: "L'agneau, à feu très doux, jusqu'à se défaire à la fourchette.",
        },
        "mole-poblano": { role: "La dinde, mijotée doucement dans la sauce." },
        "laab-kai": { role: "La carcasse, vingt minutes, pour le bouillon du laab." },
        "laab-pa": {
          role: "La peau du poisson, avec la citronnelle et le combava, quinze minutes.",
        },
      },
    },
    skim: {
      name: "Écumer",
      sub: "la mousse grise d'un bouillon",
      lede: "Retirer la mousse grise qui monte d'un bouillon. C'est elle qui le troublerait.",
      peek: {
        tool: "une écumoire et un bol d'eau froide",
        measure: "les 20 premières minutes, puis de temps en temps",
      },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis : une main passe une écumoire à plat sous la surface d'une grande marmite de bouillon où baignent des os, l'écume grise amassée sur un côté ; une flèche courbe va du bord vers le centre ; à côté, un bol d'eau où flotte l'écume retirée. Notes manuscrites : à plat sous la surface ; d'un bord vers le centre.",
      },
      names: [
        { where: "Viêt Nam", gloss: "enlever la mousse" },
        { where: "Japon", gloss: "retirer l'amertume" },
      ],
      steps: [
        "Porter doucement à frémissement : l'écume se forme mieux si l'eau chauffe sans bouillir d'un coup.",
        "Passer l'écumoire à plat sous la surface, d'un bord vers le centre, sans remuer le fond.",
        "Tremper l'écumoire dans le bol d'eau froide entre deux passages.",
        "Continuer tant qu'il en remonte.",
        "Ensuite, repasser de temps en temps.",
      ],
      trap: "Laisser bouillir : l'écume se brise en particules qui restent en suspension, et aucun passage ne les rattrape.",
      tools: [
        { name: "Écumoire", note: "ou une louche, tenue presque à plat" },
        { name: "Un bol d'eau froide", note: "pour rincer l'écumoire" },
      ],
      record: {
        measure: "les 20 premières minutes",
        tool: "écumoire, bol d'eau froide",
      },
      note: {
        title: "Clair comme un thé",
        text: "Un phở de Hanoï se juge d'abord à son bouillon, qui doit rester clair. D'où l'écume ôtée dès les premiers bouillons, puis un frémissement, jamais une ébullition, qui remettrait le gras en suspension.",
      },
      which: "où l'on écume",
      recipes: {
        "pho-bo": { role: "Un bouillon de phở se juge à sa clarté." },
        "laab-kai": { role: "Le bouillon de carcasse, écumé pendant qu'il frémit." },
        "laab-pa": { role: "Le bouillon de peau de poisson, écumé pendant qu'il frémit." },
      },
    },
    blanch: {
      name: "Blanchir",
      sub: "le trụng des nouilles, 30 secondes",
      lede: "Un bref passage dans l'eau bouillante, puis on égoutte : la nouille se réchauffe sans cuire davantage, le légume garde sa couleur.",
      peek: {
        tool: "un panier à nouilles, une casserole d'eau bouillante",
        measure: "10 à 30 secondes pour des nouilles fraîches",
      },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis, en deux temps : 1, une main plonge un panier à nouilles en grillage, au long manche de bois, garni de nouilles, dans une casserole d'eau qui bout à gros bouillons ; 2, elle le relève au-dessus de la casserole, une double flèche pour la secousse, l'eau qui s'égoutte. Notes manuscrites : 10 à 30 secondes ; égoutter d'une secousse.",
      },
      names: [
        { where: "Viêt Nam", gloss: "passer à l'eau bouillante" },
        { where: "Chine", gloss: "blanchir" },
        { where: "Japon", gloss: "givrer : blanchir une viande jusqu'à ce qu'elle pâlisse" },
      ],
      steps: [
        "Porter une grande casserole d'eau à gros bouillons : elle ne doit pas retomber quand l'aliment y entre.",
        "Plonger une portion à la fois dans le [[noodle-basket|panier]], 10 à 30 secondes pour des nouilles fraîches.",
        "Égoutter d'une secousse.",
        "Servir aussitôt.",
        "Pour un légume, le plonger ensuite dans l'eau glacée, pour fixer sa couleur.",
      ],
      trap: "Tout plonger d'un coup : l'eau cesse de bouillir, les nouilles collent et cuisent au lieu de se réchauffer.",
      tools: [
        {
          name: "Vợt trụng, le panier à nouilles",
          note: "une portion à la fois, retirée d'un geste",
        },
        { name: "Grande casserole" },
      ],
      record: { measure: "10 à 30 s", tool: "vợt trụng" },
      which: "où l'on blanchit",
      recipes: { "pho-bo": { role: "Les bánh phở, trente secondes, une portion à la fois." } },
    },
    "cure-citrus": {
      name: "« Cuire » au citron",
      sub: "le poisson cru du ceviche",
      lede: "L'acide du citron vert raffermit la chair du poisson et la rend opaque, comme le ferait la chaleur, sans aucun feu.",
      peek: {
        tool: "un bol en verre ou en inox, un presse-agrumes",
        measure: "2 à 5 minutes pour un ceviche à la liménienne",
      },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis, en deux temps : 1, une main presse un citron vert dans un presse-citron à levier au-dessus d'un saladier en verre plein de dés de poisson cru, le jus qui coule, un citron vert entier et une moitié à côté ; 2, une cuillère retourne les dés, devenus blancs et opaques. Notes manuscrites : sans insister ; 2 à 5 minutes.",
      },
      names: [
        { where: "Philippines", gloss: "le poisson cru au vinaigre ou au citron" },
        { where: "Tahiti", gloss: "le poisson cru" },
      ],
      steps: [
        "Tailler un poisson blanc très frais en dés de 2 cm.",
        "Le saler.",
        "Presser les citrons verts au dernier moment, sans insister : trop pressés, ils rendent le jus amer.",
        "Verser le jus sur le poisson et mélanger.",
        "Compter 2 à 5 minutes : l'extérieur blanchit, le cœur reste nacré.",
        "Servir aussitôt.",
      ],
      trap: "Laisser mariner une heure : le poisson devient ferme et farineux. Le ceviche liménien se mange presque à la minute.",
      tools: [
        { name: "Bol en verre ou en inox", note: "jamais en aluminium, que l'acide attaque" },
        { name: "Presse-agrumes à main" },
      ],
      record: {
        measure: "2 à 5 min",
        tool: "bol en verre",
      },
      note: {
        title: "Patrimoine",
        text: "Au Pérou, le ceviche est déclaré patrimoine culturel de la nation depuis 2004 ; en 2023, l'Unesco a inscrit les pratiques et les savoirs liés à sa préparation au patrimoine culturel immatériel de l'humanité.",
      },
      which: "« cuites » au citron",
      recipes: {
        ceviche: { role: "Le poisson cru, saisi par le citron vert et la leche de tigre." },
      },
    },
    /* ----- bind ----- */
    emulsify: {
      name: "Monter une émulsion",
      sub: "l'huile dans le jaune, goutte à goutte",
      lede: "Disperser une matière grasse dans un liquide en gouttelettes si fines qu'elles ne se séparent plus : une mayonnaise, un toum.",
      peek: {
        tool: "un fouet et un bol stable",
        measure: "l'huile goutte à goutte, puis en filet",
      },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis, en deux temps : 1, dans un bol calé sur un torchon roulé, une main fouette le jaune tandis que l'autre verse l'huile d'un petit pichet, une goutte à la fois, une flèche courbe pour le fouet ; 2, l'émulsion pâle et épaisse, le fouet qui tourne toujours, l'huile versée en filet. Notes manuscrites : goutte à goutte ; puis en filet.",
      },
      names: [
        { where: "Catalogne", gloss: "ail et huile" },
        { where: "Liban", gloss: "l'ail monté à l'huile, sans œuf" },
      ],
      steps: [
        "Sortir les ingrédients à l'avance : un jaune et une huile à la même température prennent mieux.",
        "Caler le bol sur un torchon roulé.",
        "Fouetter le jaune avec la moutarde.",
        "Verser l'huile goutte à goutte en fouettant sans arrêt, jusqu'à ce que ça épaississe.",
        "Ensuite seulement, passer à un mince filet.",
      ],
      trap: "Verser trop vite au début : l'huile ne trouve plus où se loger et l'émulsion tranche. Pour la rattraper, repartir d'un jaune neuf et y verser la sauce ratée, goutte à goutte.",
      tools: [
        { name: "Fouet" },
        {
          name: "Bol à fond rond",
          note: "calé sur un torchon roulé, pour garder les deux mains libres",
        },
      ],
      record: {
        measure: "goutte à goutte, puis en filet",
        tool: "fouet",
      },
      note: {
        title: "Sans œuf",
        text: "Le toum libanais monte sans œuf : l'ail seul, pilé ou mixé, émulsionne l'huile versée en filet, avec un trait de citron de temps en temps. Il en sort blanc et ferme comme une crème fouettée.",
      },
      which: "montées en émulsion",
    },
    "scald-starch": {
      name: "Échauder une fécule",
      sub: "une fécule, au liquide bouillant",
      lede: "Verser un liquide bouillant sur une fécule pour la cuire à moitié. Ses grains gonflent et collent : ils tiennent une pâte qui n'a pas de gluten.",
      peek: {
        tool: "une casserole et une cuillère en bois",
        measure: "le liquide à gros bouillons, versé d'un coup",
      },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis, en deux temps : 1, une main verse d'une petite casserole le lait fumant sur la fécule, dans un saladier ; 2, une cuillère en bois tourne la pâte grumeleuse. Note manuscrite : d'un coup, jamais en filet.",
      },
      names: [
        { where: "Brésil", gloss: "échauder le polvilho" },
        { where: "Japon", gloss: "la farine ébouillantée du pain de mie" },
        { where: "Chine", gloss: "la pâte à l'eau bouillante des raviolis" },
      ],
      steps: [
        "Mettre la fécule et le sel dans une grande terrine : il faut de la place pour mélanger vite.",
        "Porter le liquide et le gras à gros bouillons, pas à frémissement : la chaleur fait gonfler les grains.",
        "Le verser d'un coup sur la fécule, jamais en filet.",
        "Mélanger aussitôt à la cuillère en bois, vigoureusement, jusqu'à ne plus voir de poudre sèche.",
        "Laisser tiédir cette pâte grumeleuse, collante, translucide par endroits : chaude, elle cuirait les œufs.",
      ],
      trap: "Rattraper une pâte trop molle avec de la fécule crue. Elle n'est pas échaudée, elle boit mal et dessèche tout. Laisser plutôt la pâte refroidir : elle raffermit en tiédissant.",
      tools: [
        { name: "Une casserole", note: "pour porter le liquide à gros bouillons" },
        { name: "Une cuillère en bois", note: "ou un batteur, crochets, à vitesse lente" },
      ],
      record: {
        measure: "le liquide à gros bouillons",
        tool: "casserole, cuillère en bois",
      },
      note: {
        title: "Fervendo",
        text: "Au Brésil, la recette du pão de queijo dit « fervendo » : le lait et l'huile se versent bouillants sur le polvilho, sans attendre que la mousse retombe. Une partie de la fécule gélifie, et c'est elle qui donne au cœur son élastique.",
      },
      which: "où l'on échaude la fécule",
      recipes: {
        "pao-de-queijo": {
          role: "Toute la pâte en dépend : la fécule échaudée tient le fromage et les œufs.",
        },
      },
    },
    knead: {
      name: "Pétrir",
      sub: "une pâte, à la main",
      lede: "Écraser, étirer, replier une pâte, encore et encore. Avec une farine de blé, le gluten se forme et s'organise en un réseau élastique, qui retiendra le gaz de la levure.",
      peek: {
        tool: "les mains, sur un plan à peine fariné",
        measure: "une dizaine de minutes, jusqu'à une pâte lisse",
      },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis : deux mains sur une grosse boule de pâte, sur une planche de bois farinée ; la paume de l'une l'écrase et la pousse devant soi, une flèche droite ; l'autre en tient le bord. Une flèche courbe pour le pli ramené, deux flèches en arc au pied de la boule pour le quart de tour. Note manuscrite : jusqu'à ce qu'elle ne colle plus.",
      },
      names: [
        { where: "Italie", gloss: "pétrir, de pasta, la pâte" },
        { where: "Inde", gloss: "pétrir ; aussi tresser" },
        { where: "Monde arabe", gloss: "pétrir ; la pâte se dit ʿajīn" },
      ],
      steps: [
        "Rassembler la pâte en boule sur le plan de travail à peine fariné.",
        "L'écraser et la pousser devant soi avec la paume de la main.",
        "La replier sur elle-même, vers soi.",
        "Lui faire faire un quart de tour, et recommencer.",
        "Continuer une dizaine de minutes, jusqu'à une pâte lisse, élastique, qui ne colle plus aux doigts.",
        "Pour vérifier, étirer un petit morceau entre les doigts : il doit s'amincir jusqu'à laisser passer le jour sans se déchirer. S'il se déchire, pétrir encore 2 min.",
      ],
      trap: "Rajouter de la farine dès que la pâte colle. Au début elle colle toujours ; c'est le pétrissage qui la rend lisse. Trop de farine la rend sèche et dense. Fariner à peine le plan de travail, et continuer.",
      tools: [
        { name: "Les mains", note: "la paume surtout" },
        { name: "Un robot", note: "crochet pétrisseur, à vitesse lente" },
      ],
      record: {
        measure: "une dizaine de minutes, jusqu'à une pâte lisse",
        tool: "les mains",
      },
      note: {
        title: "Pistrix",
        text: "Le verbe vient du bas latin pistrire, tiré de pistrix, « celle qui pétrit ». Chrétien de Troyes écrit déjà pestrir, vers 1180.",
      },
      which: "où l'on pétrit la pâte",
      recipes: {
        "flamiche-au-maroilles": {
          role: "Dix minutes de pétrissage font la pâte souple qui lèvera en une heure.",
        },
        "pao-de-queijo": {
          role: "Les œufs s'y incorporent à la main, un à un : une pâte sans gluten, qu'il suffit de rendre homogène.",
        },
      },
    },
    /* ----- pound ----- */
    pound: {
      name: "Piler au mortier",
      sub: "au krok, au molcajete",
      lede: "Écraser plutôt que hacher : le pilon déchire les fibres et libère les huiles, ce qu'aucune lame ne fait.",
      peek: {
        tool: "un mortier : krok, molcajete ou marbre",
        measure: "peu à la fois, le dur avant le tendre",
      },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis : une main tient droit un long pilon de bois dans un mortier de terre cuite, du riz grillé à moitié réduit en poudre au fond ; une flèche droite pour le pilon qui tombe, une flèche courbe pour le pilon qui tourne contre la paroi. Notes manuscrites : peu à la fois ; le dur d'abord.",
      },
      names: [
        { where: "Thaïlande", gloss: "piler, d'où le som tam" },
        { where: "Viêt Nam", gloss: "piler" },
        { where: "Mexique", gloss: "concasser grossièrement" },
      ],
      steps: [
        "Commencer par ce qui est dur et sec, graines, ail, piment, avec une pincée de gros sel pour abrasif.",
        "Piler d'un mouvement vertical.",
        "Écraser ensuite en tournant contre la paroi.",
        "Ajouter le tendre, herbes ou tomate.",
        "Verser les liquides à la fin.",
        "Pour le som tam, piler à peine dans le [[krok|krok]] : on meurtrit la papaye, on ne la réduit pas.",
      ],
      trap: "Tout mettre d'un coup : les graines roulent sous les feuilles, et les feuilles virent au jus avant que les graines soient brisées.",
      tools: [
        { name: "Krok", note: "terre cuite et pilon de bois, pour meurtrir" },
        { name: "Molcajete", note: "pierre volcanique, pour broyer" },
        { name: "Mortier en marbre", note: "lisse et lourd, pour les pâtes fines" },
      ],
      record: {
        measure: "peu à la fois, le dur d'abord",
        tool: "krok, molcajete",
      },
      note: {
        title: "Le bruit du marché",
        text: "Le surnom thaï du som tam, « pok pok », imite le bruit du pilon de bois sur le mortier de terre cuite.",
      },
      which: "pilées au mortier",
      recipes: {
        "som-tam": { role: "Le pilon meurtrit la papaye et la sauce ensemble." },
        "laab-moo": { role: "Le riz gluant grillé, pilé en poudre grossière." },
        "laab-kai": { role: "La pâte grillée, pilée au mortier : le kheuang lap." },
        "laab-ped": { role: "Le riz gluant grillé, pilé en poudre grossière." },
        "laab-pa": {
          role: "Les aromates noircis, pilés en pâte noire avec la peau des aubergines.",
        },
        "laab-tao-hu": { role: "Le riz gluant grillé, pilé en poudre grossière." },
        "laab-ngua": { role: "Le riz gluant grillé, pilé en poudre grossière." },
        "mole-poblano": { role: "Les piments et les épices, broyés avant la cuisson." },
      },
    },
    /* ----- keep ----- */
    macerate: {
      name: "Faire macérer",
      sub: "l'ail et le piment du dấm tỏi",
      lede: "Laisser un aliment reposer dans un liquide qui le parfume et le garde : du vinaigre, du sel, de l'alcool. Le temps fait le reste.",
      peek: {
        tool: "un bocal en verre propre",
        measure: "trois jours au moins, à l'abri de la lumière",
      },
      sketch: {
        alt: "Croquis rapide à la plume rehaussé de lavis, en deux temps : 1, une main verse le vinaigre d'une bouteille dans un bocal à couvercle à étrier, ouvert, sur des gousses d'ail et des rondelles de piment rouge ; 2, le bocal plein et fermé sur son joint rouge, l'ail et le piment sous le vinaigre. Notes manuscrites : rien ne doit dépasser ; trois jours au moins.",
      },
      names: [
        { where: "Viêt Nam", gloss: "faire tremper" },
        { where: "Japon", gloss: "faire mariner, confire" },
      ],
      steps: [
        "Ébouillanter le bocal et son couvercle.",
        "Les laisser sécher à l'air.",
        "Y mettre l'aliment : pour un [[garlic-vinegar|dấm tỏi]], l'ail pelé et le piment en rondelles.",
        "Couvrir entièrement de liquide : rien ne doit dépasser.",
        "Fermer et oublier le bocal trois jours au moins, à l'abri de la lumière.",
      ],
      trap: "Laisser dépasser un morceau : à l'air, c'est lui qui moisit le premier, et tout le bocal avec.",
      tools: [
        { name: "Bocal en verre à couvercle", note: "jamais de métal nu au contact du vinaigre" },
      ],
      record: {
        measure: "trois jours au moins",
        tool: "bocal en verre",
      },
      which: "où l'on fait macérer",
      recipes: { "dam-toi": { role: "L'ail et le piment, trois jours dans le vinaigre de riz." } },
    },
  },
} satisfies TechniqueSheetTexts;
