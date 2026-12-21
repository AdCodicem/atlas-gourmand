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
      title: "Its name",
      text: "Ngò gai means “thorny cilantro,” for the teeth along its leaves. In Puerto Rico its name, recao, gave its own to recaíto, the herb paste it flavors.",
    },
    drawing: {
      alt: "Hand-colored engraving of culantro: a rosette of long lance-shaped leaves edged with spiny teeth, on a taproot, and a branching stem bearing oval green flower heads ringed with spiny bracts; details numbered 1 to 5 (a flower head in bloom, a flower, the fruit, a piece of leaf with its spiny teeth, a flower head in its bracts), captioned “Eryngium foetidum L. — Coriandre longue” (culantro), pl. 27.",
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
      "laab-moo": "Its leaves, on the plate of raw herbs and vegetables served with the laab.",
      "laab-kai": "On the plate of raw vegetables served alongside, as with the pork laab.",
      "laab-ped": "Its leaves, on the raw plate served with the duck.",
      "laab-pa": "On the plate of raw herbs and vegetables, with the fish.",
      "laab-tao-hu": "Its leaves, on the raw plate served on the side.",
      "laab-ngua": "On the plate of raw herbs and vegetables, beside the beef.",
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
      text: "In southern Vietnam, húng quế comes to the phở’s herb plate as a whole bunch, and everyone strips it into their own bowl. Its taste of anise comes mostly from estragole, the compound in tarragon.",
    },
    drawing: {
      alt: "Hand-colored engraving of Thai basil: a bushy plant with purple stems and dark green lance-shaped leaves, crowned with dense spikes of violet bracts and pink flowers, its roots below; details numbered 1 to 4 (a flower, a calyx, four seeds, a section of the square stem), captioned “Ocimum basilicum var. thyrsiflorum (L.) Benth. — Basilic thaï” (Thai basil), pl. 28.",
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
      "Green and lemony. Some people find it tastes of soap: a 2012 study ties part of that to a variant of an odor receptor, OR6A2, sensitive to aldehydes.",
    uses: "Always raw, added at the last moment: heat kills it. In Peru, where it’s called culantro, it flavors ceviche.",
    substitute: "[[culantro|Ngò gai]], which is stronger: halve the amount.",
    season: "All year round. In the garden, in spring and fall: heat makes it go to seed.",
    choose: "A bright green bunch, with no yellowed leaves or limp stems.",
    keep: "Stems in a glass of water, under a bag, in the fridge: up to two weeks. Dried or frozen, it loses its scent.",
    note: {
      title: "At the counter",
      text: "In Hanoi, cilantro, rau mùi, tops the phở as a matter of course: a bowl without it is ordered “không rau mùi.”",
    },
    drawing: {
      alt: "Hand-colored engraving of cilantro: a plant with broad lobed lower leaves and finely cut upper ones, bearing umbels of small pinkish-white flowers and a few round fruits, on a taproot; details numbered 1 to 5 (a flower in profile, a flower from above, a stamen, the fruit, the fruit cut in half), captioned “Coriandrum sativum L. — Coriandre” (cilantro), pl. 29.",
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
      "laab-moo": "With the mint and scallions, one of the laab’s herbs.",
      "laab-kai": "With the mint, scallions and makrut lime leaves, over the chicken.",
      "laab-ped": "With the mint, scallions and makrut lime leaves, over the duck.",
      "laab-pa": "With the mint and scallions, over the cooled fish.",
      "laab-tao-hu": "With the mint and scallions, over the fried tofu.",
      "laab-ngua": "With the mint and scallions, over the chopped beef.",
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
    uses: "Sliced raw over phở, in rings in laab. The white, sharper, is also sautéed like an onion.",
    substitute: "Green onions, or the green tops of spring onions.",
    season: "All year round, at its peak from spring to fall.",
    choose: "Firm, bright green leaves and a clean white, with no slimy parts.",
    keep: "A week in the fridge, in a bag. Stand the roots in a glass of water and it grows back.",
    note: {
      title: "Its name",
      text: "Fistulosum is Latin for “pipe-shaped”: its leaves and flower stalks are hollow. In northern Vietnam it goes by hành hoa rather than hành lá.",
    },
    drawing: {
      alt: "Hand-colored engraving of the scallion: a clump of three long white bulbs on their roots, long hollow leaves, one cut clean across its tube, and a stalk bearing a round umbel of cream flowers; details numbered 1 to 4 (a flower, a stamen, a section of hollow leaf, black seeds), captioned “Allium fistulosum L. — Ciboule” (scallion), pl. 30.",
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
      "pho-bo": "Sliced over the bowl, at the last moment.",
      "laab-moo": "Sliced into the laab, with the mint and cilantro.",
      "laab-kai": "Sliced, with the other herbs, at the last moment.",
      "laab-ped": "Sliced, with the mint, cilantro and makrut lime leaves.",
      "laab-pa": "Sliced, over the fish, at the last moment.",
      "laab-tao-hu": "Sliced into the tofu laab, with the herbs.",
      "laab-ngua": "Sliced, mixed into the beef with the herbs.",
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
        "An evergreen tree, 8 to 15 m tall. Its fruit is a star of six to eight points, most often eight, each holding one seed.",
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
    uses: "Steeped in the phở broth, often dry-toasted first. It also goes into Chinese five-spice powder.",
    substitute: "Aniseed or fennel seeds, more subtle, tied up in a muslin bag.",
    season:
      "Two harvests in Vietnam: the main one from July to October, the smaller one, hồi tứ quý, from January to March. Dried, it can be found all year round.",
    choose:
      "Whole, reddish-brown stars with eight even points. Buy it in the food aisle: its Japanese cousin, Illicium anisatum, is toxic and can’t be told apart by eye once dried.",
    keep: "A year in a closed jar, away from light. Ground, it goes stale within a few months.",
    note: {
      title: "Eight points",
      text: "Lạng Sơn, on the Chinese border, holds about 70% of Vietnam’s star anise forests, and its star anise is protected by a geographical indication.",
    },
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
      "pho-bo": "Added to the broth for its last half hour.",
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
    uses: "One stick is enough for the phở broth, with [[star-anise|the star anise]]. Mexico, for its part, cooks with Ceylon cinnamon: that’s the one mole needs.",
    substitute: "Ceylon cinnamon, which is milder: plan on a little more.",
    season: "A dried spice, available all year round.",
    choose:
      "A thick stick, a single layer, hard and very fragrant. Ceylon cinnamon, by contrast, rolls up in thin, crumbly layers.",
    keep: "A year or two as sticks, in a closed jar. It’s rich in coumarin, so go easy: no large amounts every day.",
    note: {
      title: "Văn Yên",
      text: "Văn Yên district, in Yên Bái province, is one of Vietnam’s great cassia regions: bundles of bark dry along its roadsides. Since 2010, quế Văn Yên has been a geographical indication.",
    },
    drawing: {
      alt: "Hand-colored engraving of Chinese cassia: on the left, a sprig with long, glossy, three-veined leaves and a panicle of small yellow-green flowers; on the right, a section of young trunk cut clean across, its gray-brown bark dotted with lenticels and scored with two cuts around it and one lengthwise, a strip of bark lifted and curling back on its reddish-brown inner face above the pale bared wood; at the bottom right, three sticks of dried bark curled in from both edges; details numbered 1 to 4 (a flower, a flower cut lengthwise, the black fruit in its cup, a stick cut across), captioned “Cinnamomum cassia (L.) J.Presl — Cannelle de Chine” (Chinese cinnamon), pl. 32.",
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
      { where: "Northern Vietnam" },
      { where: "China", gloss: "“herb fruit”" },
      { where: "France" },
    ],
    areas: {
      origin: "Origin: Yunnan and the highlands of northern Vietnam",
    },
    taste: "Smoky, resinous, with an almost minty coolness. Nothing like green cardamom.",
    uses: "Crushed, sometimes dry-toasted first, then dropped into the phở broth with [[star-anise|the star anise]] and [[cinnamon-stick|the cinnamon]].",
    substitute: "Indian black cardamom, Amomum subulatum, smaller and smoky too.",
    season:
      "Harvested in the fall and fire-dried on the spot. Dried, it can be found all year round.",
    choose:
      "Whole, hard, dark brown pods with a clear smell of smoke. Indian black cardamom has smaller pods.",
    keep: "A year whole, in a closed jar. Crack it open at the last moment.",
    note: {
      title: "The smell of fire",
      text: "In the mountains of Lào Cai, around Sa Pa, thảo quả grows under the forest and is dried over a wood fire: that is where its smell of smoke comes from.",
    },
    drawing: {
      alt: "Hand-colored engraving of black cardamom: a clump of leafy stems with long lance-shaped leaves, rising from a thick knotted rhizome and its roots; at its foot, a spike of yellow flowers and a tight cluster of red fruits; details numbered 1 to 5 (an enlarged flower with a broad yellow lip streaked with red, a fresh fruit cut across showing its three chambers packed with brown seeds, an enlarged seed, the dried fruit, dark brown and wrinkled lengthwise, with its short stalk, a dried fruit split open on its seeds), captioned “Lanxangia tsao-ko (Crevost & Lemarié) M.F.Newman & Škorničk. — Cardamome noire” (black cardamom), pl. 33.",
    },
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
      "pho-bo": "Crushed, it gives the Hanoi broth its smoky note.",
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
      "Fresh anchovies, cá cơm, are mixed with salt, about three parts fish to one of salt. On Phú Quốc, they ferment for twelve to fifteen months in large wooden vats bound with rattan, then the liquid is drawn off.",
    names: [
      { where: "Vietnam", gloss: "“fermented fish water”" },
      { where: "France" },
      { where: "Thailand" },
      { where: "Laos" },
    ],
    areas: {
      origin: "Production: the coasts of Vietnam, Phú Quốc island",
    },
    taste: "Salty, deep, very umami, with a strong smell that mellows in cooking.",
    uses: "It salts the phở broth at the end of cooking and makes the sauce for bún chả. In Thailand, it’s pounded into som tam.",
    substitute: "Light soy sauce, for a fish-free version. The taste changes, the saltiness stays.",
    season: "All year round: it keeps.",
    choose:
      "Check the nitrogen rating on the label: the higher it is, the richer the nước mắm; 30 °N and up marks the top of the range. Nước mắm nhĩ, the first draw, is the finest.",
    keep: "Tightly capped, away from light and heat. It darkens as it ages.",
    note: {
      title: "Phú Quốc",
      text: "On Phú Quốc island, nước mắm ferments in great wooden vats, housed in the nhà thùng; since 2012 its name has been a protected designation of origin in the European Union, the first granted to a Vietnamese product.",
    },
    drawing: {
      alt: "Hand-colored engraving of the cá cơm anchovy: a small slender fish in profile, its rounded snout overhanging the mouth, the long jaw, the very large eye, an olive-gray back, a silver stripe along the flank, a pinkish belly lined with small spines, the yellowish forked tail; details numbered 1 to 3 (the head enlarged, a scale, the fish seen from above), captioned “Stolephorus sp. — Anchois (cá cơm)” (anchovy), pl. 34.",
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
      "laab-moo": "An option in place of the padaek: cleaner, less deep.",
      "laab-kai": "An option in place of the padaek, as in the pork laab.",
      "laab-ped": "An option in place of the padaek: cleaner.",
      "laab-pa": "An option in place of the padaek, to salt the fish.",
      "laab-ngua": "An option in place of the padaek: cleaner, less deep.",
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
      "Look for the word azedo on the bag: doce is the unfermented starch. It’s white, a fine powder that squeaks between the fingers, with a faintly sour smell.",
    keep: "In a closed jar, somewhere dry: for months. If it smells musty or forms damp lumps, throw it out.",
    note: {
      title: "The sun",
      text: "In the polvilharias of southern Minas, the starch ferments for weeks in tanks, then dries in the sun on racks: that drying is what gives it the power to puff up in the oven. In Conceição dos Ouros, a Minas Gerais law recognized in 2025 the economic and social value of this artisanal way of making polvilho.",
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
  padaek: {
    name: "Padaek",
    of: "padaek",
    lede: "Laos’s fermented fish: freshwater fish, salt and rice bran, packed into a jar for six months or more. It salts laab and gives it its depth.",
    peek: {
      substitute: "fish sauce, cleaner",
      where: "Asian grocery stores, in jars, cooked",
    },
    making:
      "Small freshwater fish — mud carp, gouramis — or pieces of larger ones, scaled and gutted, are salted, then mixed with rice bran or husks. Everything is packed into a jar under a boiled stone, and the jar is sealed: it ferments for at least six months, a year if possible. Three parts fish to one of salt and one of bran, close to 20% salt: that is what keeps it without refrigeration. On Thailand’s central plain, toasted rice takes the place of the bran: the pla ra there is softer, a deep yellow.",
    names: [
      { where: "Laos" },
      { where: "Thailand" },
      { where: "Isan" },
      { where: "Cambodia", gloss: "“the Khmer fish paste”" },
    ],
    areas: {
      origin: "Padaek and pla ra: Laos and Isan",
      "pla-ra": "Pla ra: northern and central Thailand",
      prahok: "Its cousin, prahok: Cambodia",
    },
    taste:
      "Very pungent, salty, deep. Measured right, it transforms a dish and gives it a depth fish sauce can’t replace.",
    uses: "In Laos, it salts laab, bamboo shoot soups, the sauce for noodles rolled up in a lettuce leaf, and tam mak hung, the green papaya salad, whose smell carries from one room to the next. With the pieces of fish, rinse off the bran first. In Isan, its liquid, nam pla ra, goes into som tam.",
    substitute:
      "[[fish-sauce|Fish sauce]], cleaner: the saltiness stays, the depth changes. Otherwise, anchovy paste, without vinegar.",
    season:
      "All year round, in jars. In Laos, it’s made in the dry season, around April, when it’s less likely to spoil.",
    choose:
      "Buy it cooked, from a brand of known origin: raw freshwater fish can carry the liver fluke, a parasite linked to bile duct cancer. On a Thai label, the cooked liquid reads น้ำปลาร้าต้มสุก, “boiled pla ra juice.” If it doesn’t say it’s cooked, boil it for 5 minutes before using it: laab adds it off the heat.",
    keep: "In a tightly closed jar: its smell carries. Salted to nearly 20%, it keeps without refrigeration; in Laos, two years in its jar.",
    drawing: {
      alt: "Hand-colored engraving of the Mekong mud carp: a small silvery fish in profile, its spindle-shaped body covered in large scales, a forked tail and fins tinged pink; details numbered 1 to 3 (the head seen from below, showing its small mouth; a scale enlarged; a second fish seen from above), captioned “Henicorhynchus siamensis (Sauvage, 1881) — Carpe de vase du Mékong” (Mekong mud carp), plate 36.",
    },
    buy: {
      where:
        "Asian grocery stores, near the fish sauces: in jars with its pieces of fish, under the Lao name padaek or the Thai pla ra, or in bottles, the liquid alone.",
      offers: [
        {
          product: "Cooked nam pla ra, 400 ml bottle",
          details: "Delivered in the Paris region within 24 hours",
          note: "the liquid, for laab",
        },
        {
          product: "Cooked padaek, fish pieces, 450 g jar",
          details: "Delivered in the Paris region within 24 hours",
        },
        {
          product: "Freshwater fish padaek, 250 g jar",
          details: "Ships within 48 hours",
          note: "boil for 5 minutes before use",
        },
      ],
    },
    recipes: {
      "laab-moo": "The laab’s salt and depth, added off the heat.",
      "laab-kai": "Added with the kheuang lap and the broth, it salts the chopped chicken.",
      "laab-ped": "The duck laab’s salt, added off the heat.",
      "laab-pa": "Fermented fish to salt the fresh fish, with a little broth.",
      "laab-ngua": "Mixed into the chopped beef, raw or cooked: the laab’s salt and depth.",
    },
  },
  "banana-flower": {
    name: "Banana blossom",
    of: "banana blossom",
    familyLabel: "Banana family",
    lede: "The male bud hanging from the end of a bunch of bananas. In Laos, it’s sliced raw into laab; cut it into lime water, as it blackens in the air.",
    peek: {
      substitute: "cabbage, sliced very thin",
      where: "Asian grocery stores, fresh, frozen or in brine",
    },
    botany: {
      habit:
        "A giant herb, the largest of the herbaceous flowering plants: its trunk, often 5 m tall, is only a false trunk, made of its leaf sheaths wrapped tightly one inside the other, and everything grows from an underground rootstock. Each false trunk bears a single inflorescence, then dies; the suckers at its foot take over.",
      part: "The male bud, at the end of the bunch: large bracts packed tight like a lotus bud, purple outside, cream inside, each sheltering a row of small flowers. The female flowers, higher up, have become the bananas.",
    },
    names: [
      { where: "Laos" },
      { where: "Thailand" },
      { where: "Vietnam", gloss: "“banana flower”" },
      { where: "Philippines", gloss: "“banana heart”" },
      { where: "Tamil Nadu", gloss: "“banana flower”" },
      { where: "Bengal" },
    ],
    areas: {
      origin: "First cultivated: New Guinea",
      eaten: "Blossom eaten: Southeast Asia",
      "south-asia": "Eaten too: South India, Sri Lanka, Bengal",
    },
    taste:
      "Raw, it’s astringent; cooked, it turns tender and slightly sweet. It’s often compared to artichoke, for its hint of bitterness.",
    uses: "In Laos, sliced raw into laab and the sa of the north, shredded by hand into soups and stews. In Thailand, raw with nam phrik, in salads or fritters; in Vietnam, in a salad with bún riêu; in the Philippines, in kare-kare; in South India, in fritters, vazhaipoo vadai. To prepare it: peel off the tough bracts down to the cream-colored heart, then slice it thinly from the tip, straight into a bowl of cold water with lime juice or a little salt. Drain it and squeeze it dry just before serving.",
    substitute: "White or red cabbage, sliced very thin.",
    season:
      "All year round in grocery stores. In Thailand, it gets scarce at times, especially in the hot season.",
    choose:
      "A firm, heavy blossom, its purple bracts covered in a fine bloom. In Laos, the long green blossom, which doesn’t blacken when cut, is preferred over the cheaper purple one, which blackens very quickly.",
    keep: "Whole and cool, until the last moment: once cut, it blackens fast. Sliced, it waits in its lime water.",
    note: {
      title: "The name",
      text: "In Lao, ປີ (pī) names the banana blossom, but also the spire that tops a stupa, and the year.",
    },
    drawing: {
      alt: "Hand-colored engraving of the banana plant: a curved green stalk bearing hands of green bananas and, below them, the large purple bud, two bracts lifted on their rows of cream flowers; details numbered 1 to 5 (a bract opened on its row of flowers, a flower, the bud cut lengthwise through its nested bracts, a banana cut across, the whole banana plant with its bunch and bud), and a piece of green banana; captioned “Musa × paradisiaca L. — Bananier” (banana plant), pl. 37.",
    },
    buy: {
      where:
        "Asian and tropical grocery stores: whole in the fresh produce section, or sliced, frozen or in brine.",
      offers: [
        {
          product: "Whole blossom, 400 to 600 g",
          details: "Delivered in the Paris region within 24 hours",
        },
        { product: "Sliced blossom, frozen, 500 g bag", details: "In-store pickup" },
        {
          product: "Blossom in brine, 540 g jar",
          details: "Delivered in the Paris region within 24 hours",
          note: "rinse before use",
        },
      ],
    },
    recipes: {
      "laab-moo": "Raw, thinly sliced, added with the herbs: a mark of the north.",
      "laab-kai": "The same, raw, with the herbs, at the last moment.",
      "laab-ped": "Raw, with the herbs and the makrut lime leaves, at the last moment.",
      "laab-tao-hu": "Raw, thinly sliced, with the herbs, as in the pork laab.",
      "laab-ngua": "Raw, thinly sliced, mixed into the beef with the herbs.",
    },
  },
  maroilles: {
    name: "Maroilles",
    of: "Maroilles",
    lede: "The square cheese of the Thiérache, soft, with a washed red-orange rind: a cellar smell that carries far, a mild, barely salty paste.",
    peek: {
      substitute: "a Rollot or a Munster, also washed-rind",
      where: "the cheese aisle, boxed or cut to order",
    },
    making:
      "A cheese of cow’s milk alone — raw, thermized, or pasteurized — made and ripened within the appellation’s area. The milk is renneted at 32 to 38 °C, the curd cut into cubes and ladled into square molds, then turned at least three times as it drains. Salted dry or in brine, it dries for at least two days, then goes down to a damp, cool cellar (9 to 16 °C). There it is brushed or washed with salted water, often seeded with the red ferment, Brevibacterium linens: that is what colors the rind. Four sizes: the Maroilles (12.5 to 13 cm a side, at least 5 weeks of ripening), the Sorbais (12 to 12.5 cm, 4 weeks), the Mignon (11 to 11.5 cm, 4 weeks), and the Quart (8 to 8.5 cm, 3 weeks).",
    names: [
      {
        where: "Nord and Aisne",
        gloss: "the appellation’s other name, already in Savary des Brûlons’s dictionary in 1723",
      },
    ],
    areas: {
      origin: "The PDO’s area: the Thiérache, across the Nord and the Aisne",
    },
    taste:
      "A strong smell of cellar, damp brick, and forest floor, faintly of ammonia. On the tongue, a milky, barely salty paste, with a touch of acidity and bitterness, some hazelnut, and a hint of garlic. Young, it keeps a chalky heart; riper, it turns supple to the center, and stronger.",
    uses: "Melted, it makes flamiche, Maroilles tart, and goyère; in a sauce, it coats a pork tenderloin or a roast rabbit. Raw, it ends the meal, with a beer. Its fresh curd, mixed with herbs and spices, becomes boulette d’Avesnes; washed for months in salted water, vieux-lille.",
    substitute:
      "Another washed-rind cow’s-milk cheese: Rollot, from the same family, or a Munster, ripened with the same red ferment. The flamiche keeps its melt, a little less of its cellar taste.",
    season: "All year round.",
    choose:
      "A red-orange rind, even, more or less moist, and a paste that gives under the finger. The size is written after the name: Sorbais, Mignon, or Quart. A heart still chalky means a young cheese; supple to the center, it is riper, and stronger.",
    keep: "In the refrigerator, at 2 to 6 °C, in its box, itself shut in an airtight container: its smell gets into everything. Take it out half an hour before serving.",
    note: {
      title: "The 1955 ruling",
      text: "Twenty-one years before the 1976 decree, a ruling of the court of Château-Thierry, on July 17, 1955, already held that this cheese owes its worth “to the milk of the land, to the bacterial flora peculiar to the region, to the ripening cellars particular to its subsoil.” The appellation’s specification still quotes it.",
    },
    drawing: {
      alt: "Antique encyclopedia plate, hand-colored engraving: a whole Maroilles, square, its glossy red-orange rind marked by the ripening racks, a wedge cut from one side and set beside it, showing its cream paste dotted with a few holes; below, four squares of decreasing size, their sides noted by hand: 13 cm, 12.5 cm, 11.5 cm, 8.5 cm; captioned “Maroilles — Thiérache,” pl. 38.",
    },
    buy: {
      where:
        "In the cheese aisle of any French supermarket, boxed, from the Quart to the whole Maroilles; cut to order at a cheese shop. The size is written after the name.",
      offers: [
        { product: "Maroilles PDO, 360 g Mignon", details: "Ships chilled within 48 hours" },
        { product: "Maroilles PDO, 750 g large size", details: "Ships chilled within 48 hours" },
        { product: "Maroilles PDO, 180 g Quart", details: "Ships chilled within 48 hours" },
      ],
    },
    recipes: {
      "flamiche-au-maroilles":
        "The flamiche’s cheese: a Mignon, sliced, pressed into the yeast dough.",
    },
  },
};
