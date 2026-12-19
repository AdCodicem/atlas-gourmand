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
        "Coupe le légume en tronçons de 5 cm, puis retire une fine tranche sur un côté pour qu'il tienne à plat.",
        "Taille des plaques de 1 à 2 mm d'épaisseur, au couteau ou à la mandoline.",
        "Empile trois ou quatre plaques et détaille-les en bâtonnets de la même largeur.",
      ],
      trap: "Des plaques d'épaisseur inégale donnent des bâtonnets inégaux : les fins cuisent avant les gros. Règle l'épaisseur sur la plaque, pas sur le bâtonnet.",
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
        text: "Au Viêt Nam comme en Thaïlande, la papaye verte se taille souvent dans la main : la chair est entaillée de petits coups serrés, puis rabotée au couteau. Une râpe à julienne fait le même travail, sans risque pour les doigts.",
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
        "Taille d'abord une [[julienne|julienne]] de 1 à 2 mm.",
        "Rassemble les bâtonnets en fagot serré, bien alignés.",
        "Recoupe-les en travers, tous les 1 à 2 mm : chaque coupe donne une rangée de petits dés.",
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
        "Taille le légume en tranches de 4 à 5 mm.",
        "Recoupe chaque tranche en bâtonnets de la même largeur.",
        "Recoupe les bâtonnets en travers : des dés réguliers, tous de même côté.",
      ],
      trap: "Garder les chutes avec les dés : les morceaux arrondis cuisent à leur rythme. Mets-les de côté pour un bouillon.",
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
        "Épluche l'oignon et la carotte, effile le céleri.",
        "Taille-les en dés de 1 à 1,5 cm : plus la cuisson est longue, plus les dés peuvent être gros.",
        "Fais-les suer sans coloration si le fond doit rester clair, rissoler s'il doit être brun.",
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
        "Taille le légume en bâtonnets de 1 cm de section.",
        "Recoupe chaque bâtonnet en fines plaquettes de 1 à 2 mm.",
        "Pour un légume rond, coupe-le en quatre dans la longueur, puis émince : des quartiers fins.",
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
        "Pose le légume en travers de la planche et coupe son extrémité en biseau, la lame à 45°.",
        "Fais-le rouler d'un quart de tour vers toi, sans changer l'angle de la lame.",
        "Coupe à nouveau 2 à 3 cm plus loin : chaque morceau a deux faces obliques qui se croisent.",
        "Continue jusqu'au bout, toujours du même quart de tour.",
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
        "Coupe l'échalote en deux dans la hauteur, pose-la à plat et garde la racine : c'est elle qui tient les couches.",
        "Entaille-la dans la longueur tous les 2 à 3 mm, sans aller jusqu'à la racine.",
        "Fais deux ou trois entailles à l'horizontale, la main à plat dessus.",
        "Tranche en travers : les petits dés tombent tout seuls.",
        "Pour des herbes, roule les feuilles en cigare et tranche finement.",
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
        "Pose le légume à plat ; s'il roule, retire une fine tranche pour lui faire une assise.",
        "Replie le bout des doigts en griffe : la lame glisse contre les phalanges, jamais contre les ongles.",
        "Avance la main de 2 à 3 mm à chaque coupe, d'un mouvement régulier.",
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
        alt: "Croquis : une pièce de bœuf, les fibres en lignes, la lame posée en travers",
      },
      names: [
        { where: "Viêt Nam", gloss: "trancher en travers de la fibre" },
        { where: "Espagne", gloss: "contre la fibre" },
      ],
      steps: [
        "Repère le sens des fibres : de fines lignes parallèles à la surface de la viande.",
        "Pour du bœuf cru, mets la pièce vingt minutes au congélateur : elle se raffermit et se tranche plus fin.",
        "Pose la lame perpendiculaire aux fibres et tranche d'un seul mouvement, sans scier, à 1 ou 2 mm.",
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
        "Taille la viande ou le poisson en lamelles, ou en dés de moins d'1 cm.",
        "Pose-les sur un billot de bois et hache au couperet bien affûté, d'un bord du tas à l'autre.",
        "Du plat de la lame, replie le hachis sur lui-même, tourne le billot d'un quart de tour, et hache de nouveau.",
        "Recommence jusqu'à un hachis grossier et aéré : tu le sens sous la lame, et tu l'entends. Compte 5 à 10 min.",
        "S'il y en a beaucoup, hache-le en plusieurs fois, par petits tas : ça va plus vite.",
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
        "Fais chauffer la poêle à vide, à feu moyen, sans huile.",
        "Pour des épices, verse-les et remue sans arrêt : une à deux minutes, jusqu'à ce qu'elles embaument.",
        "Pour l'oignon et le gingembre du phở, pose-les coupés en deux, face contre le fond, et laisse-les noircir sans y toucher.",
        "Sors-les aussitôt de la poêle : elle continue de cuire.",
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
        text: "Au Mexique, les piments séchés passent sur le comal, la plaque de cuisson, le temps de cloquer, retournés du bout des doigts. Quelques secondes de trop et ils brûlent : toute la sauce devient amère.",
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
      sketch: { alt: "Croquis : une marmite vue de côté, quelques bulles qui montent du fond" },
      names: [
        { where: "Viêt Nam", gloss: "mijoter longtemps, les os surtout" },
        { where: "Japon", gloss: "le feu le plus doux" },
      ],
      steps: [
        "Porte le liquide à ébullition, puis baisse aussitôt le feu.",
        "Cherche le réglage où quelques bulles montent, une à une, sans que la surface ne bouge.",
        "Couvre à moitié s'il le faut, et vérifie de temps en temps : le feu dérive.",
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
      sketch: { alt: "Croquis : une écumoire passée à plat sous la surface du bouillon" },
      names: [
        { where: "Viêt Nam", gloss: "enlever la mousse" },
        { where: "Japon", gloss: "retirer l'amertume" },
      ],
      steps: [
        "Porte doucement à frémissement : l'écume se forme mieux quand l'eau monte en température sans bouillir d'un coup.",
        "Passe l'écumoire à plat sous la surface, d'un bord vers le centre, sans remuer le fond.",
        "Trempe l'écumoire dans le bol d'eau froide entre deux passages.",
        "Continue tant qu'il en remonte. Ensuite, un passage de temps en temps suffit.",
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
      sketch: { alt: "Croquis : un panier à long manche plongé dans une casserole d'eau qui bout" },
      names: [
        { where: "Viêt Nam", gloss: "passer à l'eau bouillante" },
        { where: "Chine", gloss: "blanchir" },
        { where: "Japon", gloss: "givrer : blanchir une viande jusqu'à ce qu'elle pâlisse" },
      ],
      steps: [
        "Porte une grande casserole d'eau à gros bouillons : elle ne doit pas retomber quand l'aliment y entre.",
        "Plonge une portion à la fois dans le [[noodle-basket|panier]], 10 à 30 secondes pour des nouilles fraîches.",
        "Secoue, égoutte, et sers aussitôt. Pour un légume, plonge-le ensuite dans l'eau glacée pour fixer sa couleur.",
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
        alt: "Croquis : des dés de poisson blanc dans un bol, le jus de citron vert versé dessus",
      },
      names: [
        { where: "Philippines", gloss: "le poisson cru au vinaigre ou au citron" },
        { where: "Tahiti", gloss: "le poisson cru" },
      ],
      steps: [
        "Taille un poisson blanc très frais en dés de 2 cm et sale-le.",
        "Presse les citrons verts au dernier moment, sans insister : la fin de la pression amène l'amertume de la peau.",
        "Verse le jus sur le poisson, mélange, et compte 2 à 5 minutes : l'extérieur blanchit, le cœur reste nacré.",
        "Sers aussitôt.",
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
        title: "À la minute",
        text: "Au Pérou, le citron du ceviche se presse à la minute et sans insister : trop pressée, l'écorce rend son amertume au jus. Le poisson n'y reste que quelques minutes, et le ceviche se sert aussitôt.",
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
      sketch: { alt: "Croquis : un bol calé sur un torchon roulé, le fouet, le filet d'huile" },
      names: [
        { where: "Catalogne", gloss: "ail et huile" },
        { where: "Liban", gloss: "l'ail monté à l'huile, sans œuf" },
      ],
      steps: [
        "Sors les ingrédients à l'avance : un jaune et une huile à la même température prennent mieux.",
        "Cale le bol sur un torchon roulé et fouette le jaune avec la moutarde.",
        "Verse l'huile goutte à goutte en fouettant sans arrêt, jusqu'à ce que ça épaississe.",
        "Ensuite seulement, passe à un mince filet.",
      ],
      trap: "Verser trop vite au début : l'huile ne trouve plus où se loger et l'émulsion tranche. Pour la rattraper, repars d'un jaune neuf et verse-y la sauce ratée, goutte à goutte.",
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
        "Mets la fécule et le sel dans une grande terrine : il faut de la place pour mélanger vite.",
        "Porte le liquide et le gras à gros bouillons, pas seulement à frémissement : c'est la chaleur qui fait gonfler les grains.",
        "Verse-le d'un coup sur la fécule, jamais en filet.",
        "Mélange aussitôt, vigoureusement, à la cuillère en bois, jusqu'à ce qu'il ne reste plus de poudre sèche. La pâte est grumeleuse, collante, translucide par endroits.",
        "Laisse tiédir avant d'ajouter les œufs : chaude, elle les cuirait.",
      ],
      trap: "Rattraper une pâte trop molle avec de la fécule crue. Elle n'est pas échaudée, elle boit mal et dessèche tout. Laisse plutôt la pâte refroidir : elle raffermit en tiédissant.",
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
        "Commence par ce qui est dur et sec, graines, ail, piment, avec une pincée de gros sel qui sert d'abrasif.",
        "Pile d'un mouvement vertical, puis écrase en tournant contre la paroi.",
        "Ajoute le tendre ensuite, herbes ou tomate, et les liquides à la fin.",
        "Pour le som tam, pile à peine dans le [[krok|krok]] : on meurtrit la papaye, on ne la réduit pas.",
      ],
      trap: "Tout mettre d'un coup : les graines roulent sous les feuilles, et les feuilles virent au jus avant que les graines soient brisées.",
      tools: [
        { name: "Krok", note: "terre cuite et pilon de bois, pour meurtrir" },
        { name: "Molcajete", note: "pierre volcanique, pour broyer" },
        { name: "Mortier en marbre", note: "le plus courant en France, pour les pâtes fines" },
      ],
      record: {
        measure: "peu à la fois, le dur d'abord",
        tool: "krok, molcajete",
      },
      note: {
        title: "Le bruit du marché",
        text: "Le surnom thaï du som tam, « pok pok », imite le bruit du pilon de bois sur le mortier de terre cuite. Dans un marché, l'allée des salades pilées se reconnaît à ce toc-toc, de partout à la fois.",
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
        alt: "Croquis : un bocal de vinaigre, les gousses d'ail et les rondelles de piment qui flottent",
      },
      names: [
        { where: "Viêt Nam", gloss: "faire tremper" },
        { where: "Japon", gloss: "faire mariner, confire" },
      ],
      steps: [
        "Ébouillante le bocal et son couvercle, laisse-les sécher à l'air.",
        "Mets-y l'aliment : pour un [[garlic-vinegar|dấm tỏi]], l'ail pelé et le piment en rondelles.",
        "Couvre entièrement de liquide : rien ne doit dépasser.",
        "Ferme et oublie trois jours au moins, à l'abri de la lumière.",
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
