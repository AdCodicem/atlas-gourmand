import type { ingredientSheets as fr } from "../fr/ingredientSheets";
import type { IngredientSheetText } from "../ingredientSheetTexts";

/** The encyclopedia's ingredient sheets in English — every sheet the French journal has, by pantry ref. */
export const ingredientSheets: Record<keyof typeof fr, IngredientSheetText> = {
  culantro: {
    name: "Culantro",
    of: "culantro",
    familyLabel: "Carrot family",
    lede: "Long coriander. An herb from tropical America that ended up on the phở’s herb plate.",
    peek: {
      substitute: "cilantro, at double the amount",
      where: "Asian and Caribbean grocery stores, refrigerated",
    },
    botany: {
      habit:
        "A biennial or perennial herb growing in a low rosette, 20 to 50 cm tall. Its long leaves, up to 30 cm, are edged with spiny teeth.",
      part: "Fresh leaves, picked before the plant bolts.",
    },
    names: [
      { where: "Vietnam", gloss: "“thorny cilantro”" },
      { where: "Thailand", gloss: "“Westerners’ cilantro”" },
      { where: "French Antilles", gloss: "“blessed thistle”" },
      { where: "Puerto Rico" },
      { where: "Central America" },
    ],
    areas: {
      origin: "Origin: Mexico, Central America, the Caribbean, northern South America",
      grown: "Grown: Southeast Asia",
    },
    taste:
      "Stronger than cilantro, with the same green, lemony note. It holds up to cooking and drying, where cilantro fades.",
    uses: "Blended raw into the green sauces of the Caribbean and into recaíto. In Southeast Asia, chopped over soups and salads.",
    substitute: "[[cilantro|Cilantro]], at double the amount, added at the very last moment.",
    season:
      "Imported all year round. In the garden, in summer, in partial shade: in full sun it bolts quickly.",
    choose: "Firm leaves of a clear green, with no flower stalk at the center of the rosette.",
    keep: "Rolled in a damp paper towel, a week in the fridge. It freezes and dries well.",
    note: {
      title: "At the market",
      text: "At Bến Thành market, the stallholder handed me a leaf to crush before she’d let me pay. The smell stayed on my fingers until evening. If you find some, crush a leaf too: it’s cilantro, only stronger.",
      signature: "Ho Chi Minh City, March 2025",
    },
    record: { place: "Bến Thành market, Ho Chi Minh City", date: "March 14, 2025" },
    drawing: {
      alt: "Hand-colored engraving of culantro: a rosette of broad toothed leaves, a branching stem bearing pinkish flower heads ringed with spiny bracts, a taproot; details of the fruit numbered 1 and 2, captioned “Panicaut fétide,” pl. 585.",
      credit:
        "Théodore Descourtilz, Flore pittoresque et médicale des Antilles, pl. 585 (Biodiversity Heritage Library, CC BY 2.0)",
    },
    buy: {
      where:
        "Asian and Caribbean grocery stores, sometimes labeled “sawtooth coriander,” “recao” or “chadon beni.” Frozen at Asian wholesalers.",
      offers: [
        {
          product: "Fresh bunch, about 50 g",
          details: "Delivered in the Paris region within 24 hours",
        },
        {
          product: "Frozen chopped leaves, 200 g",
          details: "Shipped in an insulated box",
          note: "perfect for recaíto",
        },
        {
          product: "Packet of seeds, about 200 seeds",
          details: "Sow in spring, in partial shade",
        },
      ],
    },
    recipes: {
      recaito: "The lead herb: it’s the recao that gives the paste its name.",
      "chadon-beni-sauce": "Blended raw with garlic and chile, it makes the whole sauce.",
      "pho-bo": "One herb among others on the plate, the Southern way.",
    },
  },
  "thai-basil": {
    name: "Thai basil",
    of: "Thai basil",
    familyLabel: "Mint family",
    lede: "Thai basil. Purple stems, mauve flowers and an aniseed scent that stands up to hot broth.",
    peek: {
      substitute: "sweet basil, less anise-like",
      where: "Asian grocery stores, in refrigerated bunches",
    },
    botany: {
      habit:
        "A tropical herb with a square, purplish stem, grown as an annual in temperate climates. Small, narrow, glossy leaves; pinkish-mauve flowers in spikes.",
      part: "Fresh leaves and flowering tops.",
    },
    names: [
      { where: "Vietnam", gloss: "“cinnamon basil”" },
      { where: "Thailand" },
      { where: "Taiwan", gloss: "“nine-story pagoda”" },
      { where: "France" },
    ],
    areas: {
      origin: "Origin: Southeast Asia",
    },
    taste:
      "Anise-like, with a hint of licorice and pepper. It stands up to heat better than Mediterranean basil.",
    uses: "Raw on the phở’s herb plate in southern Vietnam. Tossed into Thai curries and stir-fries at the last minute.",
    substitute: "Sweet basil, milder and less anise-like.",
    season:
      "Imported all year round. In a temperate garden, it grows in a pot in summer, in sun and warmth.",
    choose: "Glossy leaves with no black spots, on deep purple stems.",
    keep: "Never in the cold: it turns black below 10 °C. Stems in a glass of water, at room temperature, two or three days.",
    note: {
      title: "At the table",
      text: "At a street stall in Ho Chi Minh City, the man next to me stripped the whole bunch into his bowl. I did the same, and the broth took on a taste of anise. Pick the leaves off over the bowl, not before: bruised, they blacken fast.",
      signature: "Ho Chi Minh City, March 2025",
    },
    record: {
      place: "phở stall, District 3, Ho Chi Minh City",
      date: "March 15, 2025",
    },
    drawing: {
      alt: "Hand-colored lithograph of a basil with purple spikes: a leafy stem and three clusters of purplish-pink flowers, pencil sketches of flowers beside them; captioned “Ocimum americanum – Ocimum basilicum var. purpurascens,” plate 407.",
      credit: "Francisco Manuel Blanco, Flora de Filipinas, pl. 407 (public domain)",
    },
    buy: {
      where:
        "Asian grocery stores, in the refrigerated section, by the bunch. Plants and seeds at garden centers in spring.",
      offers: [
        {
          product: "Fresh bunch, about 80 g",
          details: "Delivered in the Paris region within 24 hours",
        },
        {
          product: "Plant in a 10 cm pot",
          details: "Bring it indoors before the first cool nights",
          note: "it hates the cold",
        },
        {
          product: "Packet of seeds, 0.5 g",
          details: "Sow somewhere warm from April",
        },
      ],
    },
    recipes: {
      "pho-bo": "Leaves stripped raw into the bowl, the Southern way.",
    },
  },
  cilantro: {
    name: "Cilantro",
    of: "cilantro",
    familyLabel: "Carrot family",
    lede: "Cilantro. In Vietnam it lands chopped on the bowl of phở with the scallions, in the North as in the South.",
    peek: { substitute: "ngò gai, half as much", where: "everywhere, in the produce section" },
    botany: {
      habit:
        "An annual herb up to 50 cm tall. Broad, lobed leaves at the base, very fine ones higher up the stem.",
      part: "Fresh leaves and stems. The roots in Thailand; the dried seeds, coriander, as a spice.",
    },
    names: [
      { where: "Southern Vietnam" },
      { where: "Northern Vietnam" },
      { where: "Thailand" },
      { where: "Peru" },
      { where: "France" },
    ],
    areas: {
      origin: "Origin: the Mediterranean basin",
    },
    taste:
      "Green and lemony. Some people find it tastes of soap: that’s genetic, down to a receptor sensitive to aldehydes.",
    uses: "Always raw, added at the last moment: heat kills it. In Peru, where it’s called culantro, it flavors ceviche.",
    substitute: "[[culantro|Ngò gai]], which is stronger: halve the amount.",
    season: "All year round. In the garden, in spring and fall: heat makes it go to seed.",
    choose: "A bright green bunch, with no yellowed leaves or limp stems.",
    keep: "Stems in a glass of water, under a bag, in the fridge: two to three weeks. Dried or frozen, it loses its scent.",
    note: {
      title: "At the counter",
      text: "In Hanoi, the phở seller asked me “rau mùi?” before I’d even sat down. Here, cilantro isn’t up for debate, only the amount is. If you don’t want any, say so when you order: “không rau mùi.”",
      signature: "Hanoi, February 2025",
    },
    record: { place: "Hàng Da market, Hanoi", date: "February 21, 2025" },
    drawing: {
      alt: "Chromolithograph of the coriander plant: stems with finely cut leaves, umbels of pink flowers and ripe fruit, a seedling with broad leaves; details numbered 1 to 14 (flowers, petals, stamens, fruit in section), captioned “Coriandrum sativum L.”",
      credit: "Köhler’s Medizinal-Pflanzen, pl. 145 (public domain)",
    },
    buy: {
      where:
        "Everywhere, in the produce section. Asian grocery stores sell it in big bunches, often with the roots on.",
      offers: [
        {
          product: "Big bunch with roots, about 100 g",
          details: "Delivered in the Paris region within 24 hours",
        },
        {
          product: "Packet of seeds, 5 g",
          details: "Sow in succession from April to September",
        },
        {
          product: "Whole coriander seeds, 50 g",
          details: "Ships within 48 hours",
          note: "for the broth: a whole other spice",
        },
      ],
    },
    recipes: {
      ceviche: "Chopped over the fish just before serving.",
      "larb-kai": "With the mint and scallions, one of the salad’s herbs.",
      "pho-bo": "Chopped over the bowl with the scallions, at the last moment.",
    },
  },
  scallion: {
    name: "Scallion",
    of: "scallions",
    familyLabel: "Amaryllis family",
    lede: "The scallion. No bulb, hollow leaves, and a sliced handful on nearly every bowl in Vietnam.",
    peek: {
      substitute: "green onions, or spring onion tops",
      where: "everywhere, in the produce section",
    },
    botany: {
      habit:
        "A perennial growing in clumps, with no true bulb. Its leaves and flower stalks are hollow, hence its Latin name.",
      part: "The green leaves and the white base, fresh.",
    },
    names: [
      { where: "Vietnam", gloss: "“leaf onion”" },
      { where: "Hanoi" },
      { where: "China" },
      { where: "Japan" },
      { where: "France" },
    ],
    areas: {
      origin: "Origin: Mongolia, Siberia, northwestern China",
      grown: "Grown: China, Korea, Japan, Vietnam",
    },
    taste: "A mild, green onion. The white has a little bite, the green is more grassy.",
    uses: "Sliced raw over phở. In Hanoi, the whites are also served whole on the side, just blanched.",
    substitute: "Green onions, or the green tops of spring onions.",
    season: "All year round, at its peak from spring to fall.",
    choose: "Firm, bright green leaves and a clean white, with no slimy parts.",
    keep: "A week in the fridge, in a bag. Stand the roots in a glass of water and it grows back.",
    note: {
      title: "At the counter",
      text: "In Hanoi, they set a saucer of barely scalded scallion whites beside my bowl. I crunched them between sips of broth. Try it: they’re mild, almost sweet.",
      signature: "Hanoi, February 2025",
    },
    record: { place: "Bát Đàn Street, Hanoi", date: "February 22, 2025" },
    drawing: {
      alt: "Hand-colored engraving of the Welsh onion: a large spherical umbel of cream flowers atop a hollow stalk, a swollen base with roots; single flowers marked a and b, handwritten caption “Allium fistulosum L.,” Tab. XXVI.",
      credit:
        "Adolphus Ypey, Vervolg ob de Avbeeldingen der Artseny-Gewassen, tab. XXVI (public domain)",
    },
    buy: {
      where:
        "Everywhere, in the produce section. Asian grocery stores sell it in big bunches, for less.",
      offers: [
        {
          product: "Bunch of about 150 g",
          details: "Delivered in the Paris region within 24 hours",
        },
        {
          product: "Packet of scallion seeds, 1 g",
          details: "Sow from March to August",
        },
      ],
    },
    recipes: {
      "pho-bo": "Sliced over the bowl, the whites served blanched on the side.",
      "larb-kai": "Chopped into the salad, with the mint and cilantro.",
    },
  },
  "star-anise": {
    name: "Star anise",
    of: "star anise",
    familyLabel: "Schisandra family",
    lede: "Star anise. An eight-pointed star, picked green in the mountains of Lạng Sơn, that gives phở broth its sweet note.",
    peek: {
      substitute: "aniseed or fennel seeds, in a muslin bag",
      where: "Asian grocery stores, spice shops",
    },
    botany: {
      habit:
        "An evergreen tree, 2 to 6 m tall in Vietnam. Its fruit is a star of six to eight points, each holding one seed.",
      part: "The fruit, picked unripe and dried until it turns reddish brown.",
    },
    names: [
      { where: "Vietnam" },
      { where: "China", gloss: "“eight horns”" },
      { where: "France", gloss: "from the Persian bādiyān, “anise”" },
      { where: "France" },
    ],
    areas: {
      origin: "Origin: Guangxi and northeastern Vietnam (Lạng Sơn, Cao Bằng)",
    },
    taste:
      "Anise-like, warm and sweet, stronger than aniseed. Both owe their taste to the same molecule, anethole.",
    uses: "Dry-toasted, then steeped in the phở broth. It also goes into Chinese five-spice powder.",
    substitute: "Aniseed or fennel seeds, more subtle, tied up in a muslin bag.",
    season:
      "Two harvests in Vietnam, in July–August and in November–December. Dried, you’ll find it all year round.",
    choose:
      "Whole, reddish-brown stars with eight even points. Buy it in the food aisle: its Japanese cousin, Illicium anisatum, is toxic and can’t be told apart by eye once dried.",
    keep: "A year in a closed jar, away from light. Ground, it goes stale within a few months.",
    note: {
      title: "At the market",
      text: "At Kỳ Lừa market, the sacks of star anise scented the whole aisle. The stallholder sorted the stars by their points: eight, nice and even, is top grade. Count them too, it only takes a moment.",
      signature: "Lạng Sơn, April 2025",
    },
    record: { place: "Kỳ Lừa market, Lạng Sơn", date: "April 8, 2025" },
    drawing: {
      alt: "Hand-colored engraving of star anise: a sprig with dark green lance-shaped leaves and two pink-to-crimson flowers, a large eight-pointed reddish-brown star below, two of its points split open on their seed; details numbered 1 to 6 (flower from above, stamen, ring of carpels, follicle, seed, seed in section), captioned “Illicium verum Hook. f. — Badianier de Chine — anis étoilé” (Chinese star anise tree, star anise), plate 31.",
    },
    buy: {
      where: "Asian grocery stores and spice shops. Go for whole stars rather than the powder.",
      offers: [
        {
          product: "Whole stars, 50 g",
          details: "Ships within 48 hours",
        },
        {
          product: "100 g bag, from Vietnam",
          details: "Delivered in the Paris region within 24 hours",
          note: "lots of broken stars",
        },
        {
          product: "Ground star anise, 40 g",
          details: "Ships within 48 hours",
        },
      ],
    },
    recipes: {
      "pho-bo": "Dry-toasted, it steeps in the broth for the whole cooking time.",
    },
  },
  "cinnamon-stick": {
    name: "Chinese cinnamon",
    of: "Chinese cinnamon",
    familyLabel: "Laurel family",
    lede: "Vietnam’s cinnamon. A thick cassia bark, stronger and sweeter than Ceylon cinnamon.",
    peek: {
      substitute: "Ceylon cinnamon, a little more of it",
      where: "Asian grocery stores, sold as cassia",
    },
    botany: {
      habit:
        "An evergreen tree, grown on plantations in northern Vietnam. In central Vietnam, a related species, Cinnamomum loureiroi, gives quế Trà My.",
      part: "The dried bark, rolled into thick sticks.",
    },
    names: [
      { where: "Vietnam" },
      { where: "China" },
      { where: "International trade" },
      { where: "France" },
    ],
    areas: {
      origin: "Origin: southern China",
      grown: "Grown: northern and central Vietnam (Yên Bái, Quảng Nam, Quảng Ngãi)",
    },
    taste:
      "Warm, sweet, almost hot. Far bolder than Ceylon cinnamon, which is finer and more floral.",
    uses: "One stick is enough for the phở broth, with [[star-anise|the star anise]]. Mexico, for its part, cooks with Ceylon cinnamon: that’s the one your mole needs.",
    substitute: "Ceylon cinnamon, which is milder: plan on a little more.",
    season: "A dried spice, available all year round.",
    choose:
      "A thick stick, a single layer, hard and very fragrant. Ceylon cinnamon, by contrast, rolls up in thin, crumbly layers.",
    keep: "A year or two as sticks, in a closed jar. It’s rich in coumarin, so go easy: no large amounts every day.",
    note: {
      title: "At the market",
      text: "In Văn Yên, bundles of bark dry along the roadsides. Someone had me chew a splinter: sweet at first, then it burns. A single stick is enough for your pot, trust me.",
      signature: "Yên Bái, November 2024",
    },
    record: { place: "Mậu A market, Văn Yên", date: "November 18, 2024" },
    drawing: {
      alt: "Chromolithograph of Chinese cassia: a sprig with long, glossy, three-veined leaves, a panicle of small yellow-green flowers; details numbered 1 to 7 (flower, section, stamens, pistil, fruit), captioned “Cinnamomum Cassia Blume.”",
      credit: "Köhler’s Medizinal-Pflanzen, pl. 77 (public domain)",
    },
    buy: {
      where: "Asian grocery stores and spice shops, often labeled “Chinese cinnamon” or “cassia.”",
      offers: [
        {
          product: "Quế sticks from Yên Bái, 100 g",
          details: "Delivered in the Paris region within 24 hours",
        },
        {
          product: "Quế Trà My bark, 50 g",
          details: "Ships within 48 hours",
          note: "the most fragrant",
        },
        {
          product: "Ground quế, 50 g",
          details: "Ships within 48 hours",
        },
      ],
    },
    recipes: {
      "pho-bo": "One stick in the broth, with the star anise.",
    },
  },
  "black-cardamom": {
    name: "Black cardamom",
    of: "black cardamom",
    familyLabel: "Ginger family",
    lede: "The phở’s black cardamom. A big, wrinkled pod, dried over a wood fire in the mountains of the North.",
    peek: {
      substitute: "Indian black cardamom",
      where: "Asian grocery stores, sold as tsaoko",
    },
    botany: {
      habit:
        "A tall perennial herb with a rhizome, a cousin of ginger, formerly named Amomum tsao-ko. It grows above 1,000 m, under the forest canopy.",
      part: "The fruit, dried over a fire, then split for its seeds.",
    },
    names: [
      { where: "Vietnam" },
      { where: "Lào Cai" },
      { where: "China", gloss: "“herb fruit”" },
      { where: "France" },
    ],
    areas: {
      origin: "Origin: Yunnan and the highlands of northern Vietnam",
    },
    taste: "Smoky, resinous, with an almost minty coolness. Nothing like green cardamom.",
    uses: "Split, dry-toasted, then dropped into the phở broth with [[star-anise|the star anise]] and [[cinnamon-stick|the cinnamon]].",
    substitute: "Indian black cardamom, Amomum subulatum, smaller and smoky too.",
    season:
      "Harvested from August to October and fire-dried on the spot. Dried, you’ll find it all year round.",
    choose:
      "Whole, hard, dark brown pods with a clear smell of smoke. Indian black cardamom has smaller pods.",
    keep: "A year whole, in a closed jar. Crack it open at the last moment.",
    note: {
      title: "At the market",
      text: "At the Sa Pa market, a Hmong woman put a pod in my hand and told me to smell it. It smelled of campfire. Toast it for a minute before you crack it: the smell doubles.",
      signature: "Sa Pa, October 2024",
    },
    record: { place: "Sa Pa market, Lào Cai", date: "October 26, 2024" },
    drawing: { alt: "" },
    buy: {
      where:
        "Asian grocery stores, in the spice aisle, sometimes labeled “Chinese black cardamom” or “tsaoko.”",
      offers: [
        {
          product: "Whole pods, 50 g",
          details: "Delivered in the Paris region within 24 hours",
        },
        {
          product: "Tsaoko from Vietnam, 30 g",
          details: "Ships within 48 hours",
          note: "beautifully smoky",
        },
      ],
    },
    recipes: {
      "pho-bo": "Split and toasted, it gives the broth its smoky note.",
    },
  },
  "fish-sauce": {
    name: "Fish sauce",
    of: "fish sauce",
    lede: "Fish sauce. Anchovies and salt, nothing else, and a year of patience in wooden vats.",
    peek: {
      substitute: "light soy sauce, for no fish",
      where: "Asian grocery stores, Phú Quốc designation",
    },
    making:
      "Fresh anchovies, cá cơm, are mixed with salt, about three parts fish to one of salt. On Phú Quốc, they ferment for twelve to eighteen months in large wooden vats bound with rattan, then the liquid is drawn off.",
    names: [
      { where: "Vietnam", gloss: "“fish water”" },
      { where: "France" },
      { where: "Thailand" },
      { where: "Laos" },
    ],
    areas: {
      origin: "Production: the coasts of Vietnam, Phú Quốc island",
    },
    taste: "Salty, deep, very umami. The richer it is in nitrogen, the less salty it tastes.",
    uses: "It salts the phở broth at the end of cooking and makes the sauce for bún chả. In Thailand, it’s pounded into som tam.",
    substitute: "Light soy sauce, for a fish-free version. The taste changes, the saltiness stays.",
    season:
      "All year round. Around Phú Quốc, the anchovies are mostly caught from August to November.",
    choose:
      "Check the nitrogen rating on the label: from 30 °N up, it’s top quality. Nước mắm nhĩ, the first draw, is the finest.",
    keep: "Tightly capped, away from light and heat. It darkens as it ages.",
    note: {
      title: "At the factory",
      text: "In a nhà thùng in Dương Đông, the owner opened the tap on a vat to let me taste the first draw. One drop on the back of my hand was enough. Do the same in the shop if they let you: a good nước mắm finishes round, not harsh.",
      signature: "Phú Quốc, January 2025",
    },
    record: { place: "nhà thùng in Dương Đông, Phú Quốc", date: "January 12, 2025" },
    drawing: {
      alt: "A naturalist’s plate showing two anchovies cut out and pasted onto old paper: at the top, a hand-colored engraving with its printed note “L’anchois ordinaire… De la Méditerranée,” at the bottom a second anchovy annotated in pen; at the foot, the handwritten line “Engraulis encrasicholus L. (Europa in littoribus).”",
      credit:
        "Cuvier, Le Règne animal, Poissons pl. 104 — Iconographia Zoologica, University of Amsterdam (public domain)",
    },
    buy: {
      where:
        "Asian grocery stores. Look for the Phú Quốc designation, protected in the European Union since 2012, and the nitrogen rating on the label.",
      offers: [
        {
          product: "500 ml bottle, 30 °N",
          details: "Delivered in the Paris region within 24 hours",
        },
        {
          product: "Phú Quốc, first draw, 40 °N, 250 ml",
          details: "Ships within 48 hours",
          note: "taste it neat",
        },
        {
          product: "1 l bottle, for everyday cooking",
          details: "Delivered in the Paris region within 24 hours",
        },
      ],
    },
    recipes: {
      "bun-cha": "The base of the sauce everything gets dipped in.",
      "som-tam": "Pounded with lime and palm sugar, it salts the salad.",
      "pho-bo": "The broth’s final seasoning.",
    },
  },
  "sour-cassava-starch": {
    name: "Polvilho azedo",
    of: "polvilho azedo",
    lede: "Cassava starch left to sour, then dried in the sun. It’s what makes pão de queijo puff up and its crust crackle.",
    peek: {
      substitute: "plain tapioca starch, with less puff",
      where: "Brazilian grocery stores, the flour aisle",
    },
    making:
      "The cassava is grated and washed in plenty of water: the starch settles to the bottom of the tanks. Left under a film of water, it ferments on its own for several weeks and turns sour. It is then crumbled onto racks in the sun, the jiraus. The sun, more than the acidity, is what lets it rise in the oven with no gluten and no yeast. Most of it is made in the south of Minas Gerais and in Santa Catarina.",
    names: [
      { where: "Brazil", gloss: "“sour powder”" },
      { where: "Colombia", gloss: "“sour starch”" },
      { where: "English-speaking countries" },
    ],
    areas: {
      origin: "Where cassava comes from: the southwestern Amazon",
      made: "Polvilho azedo: the south of Minas Gerais",
      cauca: "Almidón agrio: Cauca, Colombia",
    },
    taste:
      "A tangy smell, almost like sourdough, that fades in the oven. What’s left is a crust that crackles and a crumb that stretches.",
    uses: "Pão de queijo from Minas, biscoitos de polvilho (puffed, hollow rings sold by the bag on the beaches of Rio) and, in Colombia, pandebono and pandeyuca.",
    substitute:
      "Plain cassava starch: polvilho doce, or the tapioca starch of Asian grocery stores. The dough rises less and the crust is thinner, but the pão de queijo is still good. Some cooks mix the two, half and half.",
    season: "All year round: it’s a dry product.",
    choose:
      "Look for the word azedo on the bag: doce is the unfermented starch. It’s white, a fine powder that squeaks between your fingers, with a faintly sour smell.",
    keep: "In a closed jar, somewhere dry: for months. If it smells musty or forms damp lumps, throw it out.",
    note: {
      title: "At the polvilharia",
      text: "Near Conceição dos Ouros, the racks covered a whole field, loaded with blocks of starch crumbled out in the sun. The owner’s son was turning them with a rake. “No sun, no pão de queijo that puffs up,” he told me.",
      signature: "Conceição dos Ouros, July 2025",
    },
    record: {
      place: "polvilharia in Conceição dos Ouros, Minas Gerais",
      date: "July 22, 2025",
    },
    drawing: {
      alt: "Hand-colored engraving of cassava: a shrub with deeply lobed palmate leaves on red stalks, sprays of small pale-green flowers, a knotty stem and brown tuberous roots, one cut open on its white flesh; details numbered 1 to 5 (two flowers, the fruit, the seed, a slice of root), captioned “Manihot esculenta Crantz – Manioc,” pl. 35.",
    },
    buy: {
      where:
        "Brazilian and Latin American grocery stores, in the flour aisle: 500 g or 1 kg bags marked “polvilho azedo.” Don’t mix it up with polvilho doce, the unfermented starch.",
      offers: [
        {
          product: "Polvilho azedo from Minas, 1 kg",
          details: "Delivered in the Paris region within 24 hours",
        },
        { product: "Polvilho azedo, 500 g bag", details: "Ships within 48 hours" },
        {
          product: "Polvilho doce, 1 kg",
          details: "Delivered in the Paris region within 24 hours",
          note: "unfermented: for cutting half and half",
        },
      ],
    },
    recipes: {
      "pao-de-queijo": "The ideal in place of plain starch: more crust, a crumb that stretches.",
    },
  },
};
