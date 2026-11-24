import type { utensilSheets as fr } from "../fr/utensilSheets";
import type { UtensilSheetText } from "../utensilSheetTexts";

/** The utensil sheets in English — every sheet the French journal has, no more, no less. */
export const utensilSheets: Record<keyof typeof fr, UtensilSheetText> = {
  "sticky-rice-steamer": {
    name: "Sticky rice steamer",
    of: "a sticky rice steamer",
    categoryLabel: "Steaming",
    region: "Laos, Isan",
    lede: "The conical basket and its pot. Sticky rice cooks in the steam without ever touching the water.",
    peek: {
      fallback: "a steamer basket lined with a damp cloth",
      where: "Asian groceries, often sold as a set with the pot",
    },
    names: [
      { gloss: "the conical basket" },
      { gloss: "the steaming pot" },
      { gloss: "the lidded basket the rice is served in" },
      { gloss: "the same serving basket, in Isan" },
    ],
    history:
      "Sticky rice is the staple food of Laos and of Isan, northeastern Thailand. It is soaked, then steamed in a cone of woven bamboo set over a narrow-necked pot. The steam passes through the rice without the water ever touching it: the grains stay whole and stick together without turning mushy. Once cooked, it goes into a small lidded basket, where everyone takes it by hand.",
    areas: { grown: { label: "Everyday use: Laos, Isan" } },
    materials:
      "The huad is tightly woven bamboo. The mo nueng is an aluminum pot whose neck takes the tip of the cone.",
    steps: [
      "Soak the sticky rice overnight, four hours at the very least.",
      "Pour 5 cm of water into the pot and bring it to a rolling boil. The water must never touch the rice.",
      "Drain the rice into the wet basket, cover it with a cloth and let it cook for 15 minutes.",
      "Flip the block of rice over in the basket with a flick of the wrist, then give it another 5 to 10 minutes.",
      "Spread it out on a wooden tray, fan it to drive off the steam, then put it away in the tip khao.",
    ],
    care: {
      before:
        "Soak a new basket for several hours, overnight if you can, to take away its taste of bamboo. Wet it before each use.",
      after: "Scrape off the stuck rice, then rinse in clean water, without soap.",
      store:
        "Let it dry completely, in the sun if possible, before putting it away somewhere dry. Left damp, it molds.",
    },
    fallback:
      "If you don’t have one, use a steamer basket or a fine sieve lined with a damp cloth, over a covered pan. Flip the rice halfway through the same way.",
    record: {
      provenance: "Phosy market, Luang Prabang",
      materials: "woven bamboo, aluminum",
      acquired: "November 3, 2024, 45,000 kip",
      state: "bamboo browned by the steam, the weave loose in one spot at the rim",
    },
    sketch: {
      alt: "Annotated sketch of the huad set in the neck of its pot. Handwritten notes: a damp cloth; huad: tightly woven bamboo; narrow neck: the cone wedges into it; mo nueng: aluminum; water: 5 cm, never touching the rice; height ≈ 28 cm. Phosy market, Luang Prabang, November 2024.",
    },
    buy: {
      where: "Asian groceries, in the kitchenware aisle, often sold as a set with the pot.",
      offers: [
        { product: "Huad and aluminum pot set, Ø 28 cm", details: "Ships within 48 hours" },
        {
          product: "Huad alone, woven bamboo, 28 cm",
          details: "In-store pickup or delivery within 24 hours",
          note: "get two, they wear out",
        },
        { product: "Tip khao, lidded serving basket", details: "Ships within 48 hours" },
      ],
    },
    recipes: { "larb-kai": { role: "The sticky rice served with it, eaten by hand." } },
  },
  molcajete: {
    name: "Molcajete",
    of: "a molcajete",
    categoryLabel: "Mortar",
    region: "Mexico",
    lede: "The volcanic stone mortar. Three legs, a pestle of the same stone, and salsas that keep their bite.",
    peek: {
      fallback: "a granite mortar, or a blender in short pulses",
      where: "Mexican groceries, kitchenware shops",
    },
    names: [
      { gloss: "the mortar" },
      { gloss: "the pestle, from the Nahuatl texolotl" },
      { gloss: "from molli, sauce, and caxitl, bowl" },
    ],
    history:
      "The molcajete comes from Mesoamerica, where the Aztecs and the Maya already used it. Its name comes from the Nahuatl molcaxitl, the sauce bowl. A true one is carved from a single block of porous basalt, pestle included. Salsas and guacamole are still made in it, and its stone holds heat so well that sizzling dishes are served in it.",
    areas: { origin: { label: "Origin: Mesoamerica, from central Mexico to Guatemala" } },
    materials:
      "Vesicular basalt, carved from a single block. Beware of imitations made of concrete mixed with volcanic grit.",
    steps: [
      "Set the molcajete on a folded dish towel, so it won’t slide.",
      "Crush the garlic with the coarse salt first, rolling the tejolote against the sides.",
      "Add the roasted chiles, then the tomatoes, a handful at a time.",
      "Grind in circles, without pounding: you want a chunky sauce, not a purée.",
      "Serve in the molcajete: it keeps the sauce at the right temperature.",
    ],
    care: {
      before:
        "Season it before its first use: grind raw white rice, rinse, and start again until the rice no longer turns gray. Finish with a garlic paste.",
      after:
        "Rinse with hot water and a stiff brush, preferably without soap: the porous stone holds on to smells.",
      store: "Let it air-dry before putting it away.",
    },
    fallback:
      "If you don’t have one, use a granite mortar, or a blender in short pulses. The sauce will be smoother.",
    record: {
      provenance: "Cholula market, Puebla",
      materials: "black basalt carved from a single block",
      acquired: "January 17, 2025, 650 pesos",
      state: "seasoned with rice three times, not a speck of grit left",
    },
    sketch: {
      alt: "Annotated sketch of the molcajete, its pestle resting on the rim. Handwritten notes: tejolote; porous basalt, a single block; three legs; seasoned with rice before the first use; Ø ≈ 20 cm. Cholula market, Puebla.",
    },
    buy: {
      where:
        "Mexican groceries and kitchenware shops. Check that the stone is carved from a single block.",
      offers: [
        {
          product: "Basalt molcajete, Ø 20 cm, with tejolote",
          details: "Raw stone, to be seasoned",
        },
        {
          product: "Small serving molcajete, Ø 15 cm",
          details: "Ships within 48 hours",
          note: "for serving the salsa",
        },
      ],
    },
    recipes: { "mole-poblano": { role: "For grinding the toasted spices, one at a time." } },
  },
  tagine: {
    name: "Tagine",
    of: "a tagine",
    categoryLabel: "Slow cooking",
    region: "Morocco",
    lede: "The earthenware dish with a conical lid. It simmers over a low heat, and the steam falls back onto the meat.",
    peek: {
      fallback: "a cast-iron Dutch oven, over a very low heat",
      where: "North African groceries, kitchenware shops",
    },
    names: [
      { gloss: "the vessel and the dish cooked in it" },
      { gloss: "the earthenware brazier it simmers on" },
      { gloss: "the frying pan, its possible ancestor" },
    ],
    history:
      "The word comes from the Arabic ṭajin, perhaps from the Greek tágēnon, the frying pan. In Morocco, tagine means both the vessel and the dish cooked in it. Its conical lid condenses the steam and sends it back down: the meat braises with almost no water. Traditionally it sits on a kanoun, an earthenware brazier filled with embers.",
    areas: { grown: { label: "Everyday use: Morocco, Algeria" } },
    materials:
      "Earthenware, plain or glazed. A cooking tagine is thick and plain; painted tagines are often made for serving.",
    steps: [
      "Oil the bottom and line it with sliced onions: they protect the meat.",
      "Lay in the meat and the spices, with only a little water in the bottom.",
      "Set the tagine on a heat diffuser, over a low heat, and put the lid on.",
      "Let it simmer without lifting the lid too often: the steam does the work.",
      "Serve in the tagine, right on the table.",
    ],
    care: {
      before:
        "Season a new tagine: soak it for at least an hour, rub the inside with olive oil, put it in a low oven and let it cool in there.",
      after:
        "Wash in hot water, without harsh detergent. Never cold water on a hot tagine, nor a cold tagine over high heat.",
      store: "Let it dry completely before putting it away, lid on.",
    },
    fallback:
      "If you don’t have one, use a cast-iron Dutch oven with a heavy lid, over a very low heat. Use less water than usual.",
    record: {
      provenance: "potters’ quarter of Aïn Nokbi, Fez",
      materials: "glazed earthenware",
      acquired: "June 6, 2024, 120 dirhams",
      state: "bottom blackened by the embers, lid intact",
    },
    sketch: {
      alt: "Annotated sketch of the tagine, dish and conical lid. Handwritten notes: conical earthenware lid; the steam falls back; on a diffuser; never cold water; Ø ≈ 30 cm. Potters’ quarter of Aïn Nokbi, Fez.",
    },
    buy: {
      where:
        "North African groceries and kitchenware shops. For cooking, choose a cooking tagine, not a decorative one.",
      offers: [
        {
          product: "Earthenware cooking tagine, Ø 30 cm",
          details: "Ships within 48 hours, reinforced packaging",
        },
        {
          product: "Cast-iron heat diffuser, Ø 21 cm",
          details: "Gas and electric stovetops",
          note: "essential",
        },
      ],
    },
    recipes: {
      "mrouzia-tagine": {
        role: "For simmering the lamb slowly with honey and ras el hanout.",
      },
    },
  },
  krok: {
    name: "Krok",
    of: "a krok",
    categoryLabel: "Mortar",
    region: "Isan, Laos",
    lede: "The clay mortar and its wooden pestle. You don’t grind in it, you bruise: it is the tool for som tam.",
    peek: {
      fallback: "a sturdy mixing bowl and a rolling pin",
      where: "well-stocked Asian groceries",
    },
    names: [
      { gloss: "the clay mortar" },
      { gloss: "the wooden pestle" },
      { gloss: "the sound of the pestle in the clay" },
    ],
    history:
      "The clay mortar with a wooden pestle is an old utensil of northeastern Thailand and Laos. Its first use is som tam, the pounded green papaya salad, born among the Lao. Lighter than a granite mortar, it bruises vegetables without turning them to mush. Thais call its sound “pok pok.”",
    areas: { grown: { label: "Everyday use: Isan, Laos" } },
    materials:
      "Unglazed earthenware, fired only once at a moderate temperature, and so fragile. Hardwood pestle.",
    steps: [
      "Pound the garlic and the chiles first.",
      "Add the yard-long beans and the tomatoes, and barely crush them.",
      "Add the shredded papaya, the lime, the palm sugar and the fish sauce.",
      "Pound with one hand and turn with a spoon in the other, in time with the pestle.",
      "Taste and adjust: sour, salty, sweet, hot.",
    ],
    care: {
      before: "Rinse it in lukewarm water before its first use.",
      after: "Rinse in lukewarm water, without soap: the porous clay would take on its smell.",
      store:
        "Let it dry completely, pestle included, or the wood will mold. Avoid knocks: clay cracks easily.",
    },
    fallback:
      "If you don’t have one, use a sturdy mixing bowl and the end of a rolling pin. Pound gently: you want to bruise, not grind.",
    record: {
      provenance: "night market, Khon Kaen",
      materials: "unglazed earthenware, wooden pestle",
      acquired: "November 20, 2024, 250 baht",
      state: "a chip on the rim, otherwise intact",
    },
    sketch: {
      alt: "Quick pen sketch with a watercolor wash: the krok, a terracotta mortar on its foot, the wooden pestle and a spoon standing in it on grated papaya and a chile. Handwritten notes: hardwood pestle; bruise, don’t grind; unglazed terracotta; Ø ≈ 25 cm. Khon Kaen, Nov. 2024.",
    },
    buy: {
      where:
        "Well-stocked Asian groceries and kitchenware shops. Shipping is risky: check the packaging.",
      offers: [
        {
          product: "Earthenware krok and wooden pestle, Ø 25 cm",
          details: "Ships within 48 hours, reinforced packaging",
        },
        {
          product: "Spare wooden pestle, 30 cm",
          details: "In-store pickup or delivery within 24 hours",
        },
      ],
    },
    recipes: { "som-tam": { role: "For pounding the papaya without turning it to mush." } },
  },
  couscoussier: {
    name: "Couscoussier",
    of: "a couscoussier",
    categoryLabel: "Steaming",
    region: "Maghreb",
    lede: "The pot and its perforated basket. The broth cooks below, the semolina swells above, in its steam.",
    peek: {
      fallback: "a metal colander over a stockpot",
      where: "North African groceries, kitchenware shops",
    },
    names: [{ gloss: "the perforated top basket" }, {}, { gloss: "the pot and its basket" }],
    history:
      "Since 2020, couscous has been on UNESCO’s list of intangible cultural heritage, in the names of Algeria, Mauritania, Morocco and Tunisia. Utensils close to the couscoussier, dated to the 9th century, have been found at Tiaret, in Algeria. The first written couscous recipes appear in Arabic cookbooks of the 13th century. Once made of perforated earthenware, the couscoussier is now made of aluminum or stainless steel.",
    areas: { grown: { label: "Everyday use: the Maghreb, Mauritania" } },
    materials:
      "Aluminum or stainless steel today, earthenware in the past. Two pieces: the pot, and the perforated basket that fits into it.",
    steps: [
      "Moisten the semolina with salted water, roll it between your palms, then oil it.",
      "Seal the joint between pot and basket with a strip of cloth coated in dough, so the steam doesn’t escape.",
      "Pour the semolina into the basket without packing it down, over the simmering broth. Count 15 to 20 minutes once the steam comes through it.",
      "Tip it out into a large dish, sprinkle it with water and separate the grains with your fingertips.",
      "Repeat twice. On the last pass, add the butter.",
    ],
    care: {
      before: "Wash a new couscoussier in hot soapy water and rinse well.",
      after: "Unclog the basket’s holes with a brush. No steel wool on aluminum.",
      store: "Put it away completely dry, the basket inside the pot.",
    },
    fallback:
      "If you don’t have one, set a metal colander over a stockpot and seal the joint with a damp dish towel. The semolina must never touch the broth.",
    record: {
      provenance: "Seffarine Square, Fez",
      materials: "tinned copper",
      acquired: "June 8, 2024, 650 dirhams",
      state: "tinning worn at the bottom, one handle soldered back on",
    },
    sketch: {
      alt: "Annotated sketch of the couscoussier, the keskes set on the pot. Handwritten notes: 3 steamings, semolina not packed down; perforated basket; sealed joint; below: broth, ≈ 6 l. Seffarine Square, Fez.",
    },
    buy: {
      where:
        "North African groceries and kitchenware shops. Stainless steel lasts longer, aluminum heats faster.",
      offers: [
        { product: "Aluminum couscoussier, 6 l", details: "Ships within 48 hours" },
        {
          product: "Stainless steel couscoussier, 8 l, induction base",
          details: "Ships within 48 hours",
          note: "for a crowd",
        },
      ],
    },
  },
  "noodle-basket": {
    name: "Noodle basket",
    of: "a noodle basket",
    categoryLabel: "Blanching",
    region: "Vietnam",
    lede: "The phở vendor’s little long-handled basket. One portion of noodles, a second or two in boiling water, and the bowl is ready.",
    peek: {
      fallback: "a small long-handled strainer",
      where: "Asian groceries, kitchenware aisle",
    },
    names: [
      { gloss: "the blanching net" },
      { gloss: "the one for phở noodles" },
      { gloss: "the wire-mesh net" },
    ],
    history:
      "Phở was born in the early 20th century in northern Vietnam, in Nam Định province, then in Hanoi. The first vendors carried their kitchen on their shoulders, slung from a carrying pole: the gánh phở. The fresh noodles, already cooked, only pass through boiling water to warm up. The vợt trụng is made for that gesture, bowl after bowl.",
    areas: { grown: { label: "Everyday use: all of Vietnam" } },
    materials:
      "A deep basket of stainless steel mesh, about 14 cm across. A long handle of wood or bamboo, which doesn’t heat up, often ending in a hook.",
    steps: [
      "Keep a small pan of water at a rolling boil, separate from the broth.",
      "Put a single portion of bánh phở in the basket: the water has to circulate.",
      "Plunge the basket in, shake it, lift it out: a second or two is enough for fresh noodles.",
      "Drain with one sharp shake and tip the noodles into a hot bowl.",
      "Lay the meat on top and pour the scalding broth over it.",
    ],
    care: {
      before: "Wash it in hot soapy water before its first use and rinse well.",
      after: "Brush the mesh under hot water right away, before the starch dries.",
      store: "Hang it by its hook, the handle completely dry.",
    },
    fallback:
      "If you don’t have one, a small long-handled strainer or a wide skimmer will do. Plunge it in and lift it straight out, without leaving the noodles in the water.",
    record: {
      provenance: "Đồng Xuân market, Hanoi",
      materials: "stainless steel mesh, bamboo handle",
      acquired: "March 9, 2025, 60,000 đồng",
      state: "mesh a little dented, handle blackened at the end",
    },
    sketch: {
      alt: "Annotated sketch of the vợt trụng plunged into the pot of boiling water. Handwritten notes: bamboo handle, hook for hanging; stainless steel mesh, Ø ≈ 14 cm; 1–2 s; 1 portion at a time. Đồng Xuân market, Hanoi.",
    },
    buy: {
      where: "Asian groceries, in the kitchenware aisle, and restaurant supply stores.",
      offers: [
        {
          product: "Stainless steel vợt trụng, wooden handle, Ø 14 cm",
          details: "In-store pickup or delivery within 24 hours",
        },
        {
          product: "Set of 2 noodle baskets, Ø 12 and 14 cm",
          details: "Ships within 48 hours",
          note: "one for the noodles, one for the bean sprouts",
        },
      ],
    },
    recipes: {
      "pho-bo": { role: "Warms each portion of bánh phở just before the broth goes in." },
    },
  },
};
