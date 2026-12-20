import type { recipePages as fr } from "../fr/recipePages";
import type { AlternativeText } from "../recipePageTexts";

/*
 * The recipe pages in English — every word the French journal writes on them, no more, no less
 * (typed by the French: a missing or extra key doesn't compile). A rewrite's `from` is the words
 * the English steps cite the line with.
 */

const phoTip = "Add the star anise at the end of cooking, never before — it turns bitter.";
const chickenTip =
  "Never let the chicken boil: at a rolling boil, its flesh falls apart and the broth turns cloudy.";
const vegetableTip =
  "A vegetable broth gains nothing from cooking more than an hour: past that, the daikon turns it bitter.";

/** The soy sauce offered to a reader who eats no fish — `from` the words the steps cite the fish sauce with. */
const soyForFish = (from: string, to: string): AlternativeText => ({
  label: "No fish",
  comment: "sweeter, salt a little more",
  rewrites: [{ from, to }],
});

/** The laab's utensils, as the family names them — each recipe says its own cleaver. */
const laabUtensils = {
  steamer: {
    name: "Sticky rice basket and its pot",
    fallback: "Failing that, a steamer lined with a damp cloth.",
  },
  krok: {
    name: "Mortar and pestle",
    fallback: "Failing that, a coffee grinder, in short pulses.",
  },
  wok: { name: "Wok", fallback: "Failing that, a large skillet." },
  saucepan: { name: "Saucepan" },
};

const dippingBowls = {
  name: "Little dishes, one per guest",
  fallback: "Failing that, a saucer will do.",
};

export const recipePages: typeof fr = {
  /* ===== Phở bò — the mother ================================================ */
  "pho-bo": {
    short: "with beef",
    family: { name: "phở" },
    lead: "The soup that wakes Hanoi up — a clear broth simmered all night, beef seared by the scalding broth.",
    difficulty: "difficulty: it has to be earned, but it can be done!",
    place: {
      label: "Hanoi",
      note: "Bát Đàn Street, in the Old Quarter: a phở address known for its morning line",
    },
    story: {
      text: "Phở was born in northern Vietnam in the early 20th century, between Nam Định and Hanoi; its kinship, with Chinese cooking or French pot-au-feu, is still argued over. In Hanoi it is mostly eaten in the morning, on the street, a clear broth seasoned at the table with a squeeze of lime, chile, or garlic vinegar. It went south with the migrants of 1954, where it picked up bean sprouts and the herb plate, then around the world with the diaspora after 1975. In 2024, the craft of Hanoi phở was added to Vietnam’s national intangible cultural heritage. Since 2017, December 12 has been Phở Day.",
      place: "Hà Nội",
    },
    sketch: {
      caption: "a bowl of phở bò, its herbs beside it",
      imageNote: "bowl of phở, chopsticks, herbs",
    },
    postcard: {
      alt: "The Turtle Tower on its grassy islet in the middle of Hoàn Kiếm Lake, wrapped in early-morning mist; its reflection in the still water, the trees and old buildings of the shore faded, a willow branch in the foreground",
      caption: "Hoàn Kiếm Lake, early in the morning",
      printed: "HÀ NỘI — Hoàn Kiếm Lake",
    },
    cuts: { beef: { what: "the beef" }, scallion: { what: "the scallions" } },
    ingredients: {
      broth: {
        title: "For the broth",
        note: "Start it the day before — it must never boil, only simmer.",
        items: {
          onion: { prep: "to dry-toast" },
          ginger: { prep: "halved" },
          "black-cardamom": {
            prep: "crushed",
            comment: "the smokiness of Hanoi’s broth",
            alternatives: {
              "green-cardamom": {
                prep: "crushed",
                comment: "less smoky, more floral",
                rewrites: [{ from: "the black cardamom", to: "the green cardamom" }],
              },
            },
          },
          "fish-sauce": {
            comment: "the deep saltiness of the broth",
            alternatives: {
              "soy-sauce": soyForFish("with the fish sauce", "with the light soy sauce"),
            },
          },
        },
      },
      bowls: {
        title: "For the bowls",
        items: {
          "beef-shank": { prep: "to slice thin" },
          egg: { prep: "for the bò tái" },
          scallion: { prep: "thinly sliced" },
        },
      },
      garnishes: {
        title: "For serving",
        note: "Everything comes to the table raw; everyone builds their own bowl.",
        items: {
          "thai-basil": {
            comment: "aniseed, the scent of the North",
            alternatives: { mint: { comment: "fresher, less aniseed" } },
          },
          lime: { prep: "in wedges" },
          "birds-eye-chili": {
            comment: "Hanoi’s heat",
            alternatives: {
              chili: {
                name: "long red chile",
                prep: "seeded",
                label: "Milder",
                comment: "just a little warmth",
              },
              "cayenne-pepper": { label: "Hotter", comment: "a heat that lingers" },
            },
          },
        },
      },
      "hot-sauce": {
        title: "For the hot sauce",
        note: "Hanoi’s purists do without it — it’s a southern habit.",
      },
    },
    steps: {
      broth: {
        title: "The broth",
        body: [
          "[[dry-toast|Dry-toast]] the halved onions and ginger, ((until they blacken slightly)).",
          "Add them to the water with the bones, [[cinnamon-stick|the cinnamon]], and [[black-cardamom|the black cardamom]].",
          "Let it [[simmer|simmer]] for 3 hr, without ever boiling.",
          "Add [[star-anise|the star anise]] for the last half hour.",
        ],
        cook: { timer: { label: "3 hr" }, tip: phoTip },
      },
      skim: {
        title: "Skimming",
        body: [
          "[[skim|Skim]] regularly: a phở broth is judged by its clarity.",
          "Season [[fish-sauce|with the fish sauce]] only at the end of cooking.",
        ],
      },
      noodles: {
        title: "The noodles",
        body: [
          "[[blanch|Blanch]] the bánh phở for 30 sec in boiling water, no more, one portion at a time in the [[noodle-basket|vợt trụng]].",
          "Drain them and divide them among the warm bowls.",
        ],
        cook: { timer: { label: "30 sec" } },
      },
      assembly: {
        title: "The assembly",
        body: [
          "Lay the slices of raw beef, [[slice-against-grain|cut against the grain]], on the noodles: the scalding broth sears them.",
          "Add the [[slice-thin|thinly sliced]] [[scallion|scallions]], the [[cilantro|cilantro]], and the lime{{garlic-vinegar|, and a dash of [[garlic-vinegar|dấm tỏi]]}}.",
          "Serve right away.",
        ],
      },
      "hot-sauce": {
        title: "The hot sauce",
        body: "Mix the hoisin sauce and the sriracha, one little dish per guest: everyone dips their meat in it.",
      },
    },
    tip: phoTip,
    equipment: {
      stockpot: {
        name: "Large stockpot, about 8 l",
        fallback: "Failing that, the biggest Dutch oven, topped up with hot water as it cooks.",
      },
      "cast-iron-pan": {
        name: "Cast-iron skillet, to char the onions and ginger",
        fallback:
          "Failing that, hold them right over the gas flame, or put them under the oven’s broiler.",
      },
      "fine-strainer": {
        name: "Fine-mesh strainer",
        fallback: "Failing that, line an ordinary strainer with a clean kitchen towel.",
      },
      "noodle-basket": {
        name: "Vợt trụng, the noodle basket",
        fallback: "Failing that, a small strainer with a handle will do.",
      },
      "dipping-bowls": dippingBowls,
    },
  },

  /* ===== Phở gà — near: the same bowl, another broth ======================== */
  "pho-ga": {
    short: "with chicken",
    lead: "The phở for mornings without beef — a free-range chicken, a clear broth where the ginger speaks louder.",
    difficulty: "difficulty: quicker than the bò, and just as good",
    place: {
      label: "Hanoi",
      note: "Hanoi’s Old Quarter, where phở gà is served in the morning just like phở bò",
    },
    story: {
      text: "Phở gà is Hanoi’s chicken phở, served at the same hours as phở bò. According to a widespread account, it took hold around 1939, when the colonial administration banned the sale of beef on certain days of the week. Its broth is made with a whole chicken, often free-range, and lifted with charred ginger. In Hanoi, finely shredded lime leaves fall onto the bowl at the last moment: that is its signature.",
      place: "Hà Nội",
    },
    sketch: {
      caption: "phở gà, its lime leaves",
      imageNote: "bowl of phở gà, makrut lime leaves",
    },
    ingredients: {
      broth: {
        note: "An hour and a half of simmering is enough — chicken doesn’t hold up as long as beef.",
        items: { chicken: { name: "free-range chicken", prep: "whole, poached, then shredded" } },
      },
      garnishes: { items: { "makrut-lime-leaf": { prep: "very finely shredded" } } },
    },
    steps: {
      broth: {
        body: [
          "[[dry-toast|Dry-toast]] the halved onions and ginger.",
          "Put the whole chicken and the carcasses in the cold water.",
          "Add the onions, the ginger, and [[cinnamon-stick|the cinnamon]].",
          "Let it [[simmer|simmer]] for 1 hr 30 min: the chicken must stay whole.",
          "Add [[star-anise|the star anise]] for the last half hour.",
        ],
        cook: { timer: { label: "1 hr 30 min" }, tip: chickenTip },
      },
      chicken: {
        title: "The chicken",
        body: [
          "Take the chicken out and let it cool a little.",
          "Shred the meat by hand.",
          "Put the skin and bones back into the pot: they haven’t finished their work.",
        ],
      },
      assembly: {
        body: [
          "Lay the shredded chicken on the noodles.",
          "Add the [[slice-thin|thinly sliced]] [[scallion|scallions]], the [[cilantro|cilantro]], the makrut lime leaves, and the lime{{garlic-vinegar|, and a dash of [[garlic-vinegar|dấm tỏi]]}}.",
          "Serve right away.",
        ],
      },
    },
    tip: chickenTip,
    changes: [
      "A free-range chicken instead of the marrow bones and the beef shank",
      "An hour and a half of broth instead of three",
      "More ginger, no black cardamom",
      "Shredded makrut lime leaves at the table",
    ],
  },

  /* ===== Phở chay — far: another broth, another town, another story ========= */
  "pho-chay": {
    short: "vegetarian",
    lead: "The phở of the pagodas: a broth of mushrooms and daikon, golden tofu, and not a drop of fish sauce.",
    difficulty: "difficulty: peaceful, like a pagoda courtyard",
    place: {
      label: "Huế",
      note: "Từ Hiếu Pagoda, one of the pagodas of Huế, a city of monks and vegetarian cooking",
    },
    story: {
      text: "Phở chay is the vegetarian phở of Vietnamese Buddhist cooking, ẩm thực chay. Huế, the former imperial capital and a city of pagodas, is one of its homes. The broth trades bones for mushrooms, daikon, and sometimes a fruit to sweeten it, and soy sauce stands in for nước mắm. Many Vietnamese eat chay on the first and fifteenth days of the lunar month.",
      place: "Huế",
    },
    sketch: {
      caption: "phở chay, its golden tofu",
      imageNote: "bowl of phở chay, golden tofu",
    },
    ingredients: {
      broth: {
        title: "For the broth",
        note: "An hour is enough: any longer and the daikon turns the broth bitter.",
        items: {
          daikon: { prep: "in big chunks" },
          shiitake: { prep: "dried, rehydrated" },
          apple: { prep: "halved" },
          onion: { prep: "to dry-toast" },
          ginger: { prep: "halved" },
          "soy-sauce": { comment: "the salt of the broth" },
        },
      },
      bowls: { items: { tofu: { note: "firm", prep: "sliced, pan-fried until golden" } } },
    },
    steps: {
      broth: {
        title: "The broth",
        body: [
          "[[dry-toast|Dry-toast]] the onions and ginger.",
          "Put them in the cold water with the daikon, the carrots, the shiitake, and their soaking water.",
          "Add the apple and [[cinnamon-stick|the cinnamon]].",
          "Let it [[simmer|simmer]] for 1 hr, no more.",
          "Add [[star-anise|the star anise]] for the last half hour.",
        ],
        cook: { timer: { label: "1 hr" }, tip: vegetableTip },
      },
      skim: {
        body: [
          "[[skim|Skim]] for the first few minutes.",
          "Then strain the broth.",
          "Season with the soy sauce at the end of cooking.",
          "Taste, and add more if it needs it.",
        ],
      },
      tofu: {
        title: "The tofu",
        body: [
          "Pat the tofu dry.",
          "Cut it into half-centimeter slices.",
          "Brown it in a skillet with a drizzle of oil, 2 min per side.",
        ],
      },
      assembly: {
        body: [
          "Lay the golden tofu on the noodles.",
          "Add the [[slice-thin|thinly sliced]] [[scallion|scallions]], the [[cilantro|cilantro]], and the lime{{garlic-vinegar|, and a dash of [[garlic-vinegar|dấm tỏi]]}}.",
          "Pour the scalding broth over the top.",
        ],
      },
    },
    tip: vegetableTip,
    changes: [
      "A broth of shiitake, daikon, and apple instead of the bones",
      "Golden tofu instead of the beef",
      "Soy sauce instead of fish sauce",
      "Another place: a pagoda in Huế",
    ],
  },

  /* ===== Phở cuốn — very far: no broth at all, the same noodle ============== */
  "pho-cuon": {
    short: "in rolls",
    lead: "The phở that lost its broth: the noodle as one big sheet, rolled around beef stir-fried with garlic, dipped in a sweet-and-sour sauce.",
    difficulty: "difficulty: rolled at the table, mid-conversation",
    place: {
      label: "Ngũ Xã",
      note: "Ngũ Xã island, on Trúc Bạch Lake, lined with phở cuốn restaurants",
    },
    story: {
      text: "Phở cuốn rolls the rice noodle, as one big sheet, around beef stir-fried with garlic and herbs, with no broth. It is said to have been born on Ngũ Xã island, by Trúc Bạch Lake, the day a kitchen ran out of broth: the story is undated. The rolls are dipped in a sweet-and-sour sauce made with nước mắm and eaten by hand, to share. Today the neighborhood is lined with restaurants that have made it their specialty.",
      place: "Ngũ Xã, Hà Nội",
    },
    sketch: { caption: "the rolls and their sauce", imageNote: "phở cuốn rolls, dipping sauce" },
    ingredients: {
      rolls: {
        title: "For the rolls",
        items: {
          "rice-noodle-sheet": { note: "fresh" },
          beef: { prep: "in thin strips" },
          garlic: { prep: "minced" },
          "fish-sauce": {
            comment: "to marinate the beef",
            alternatives: { "soy-sauce": soyForFish("the fish sauce", "the soy sauce") },
          },
          lettuce: { prep: "leaves separated" },
          mint: { alternatives: { "thai-basil": { comment: "more aniseed" } } },
        },
      },
      "dipping-sauce": {
        title: "For the dipping sauce",
        note: "Make it first: the sugar needs time to dissolve.",
        items: {
          "fish-sauce": {
            comment: "the base of the sauce",
            alternatives: { "soy-sauce": soyForFish("the fish sauce", "the soy sauce") },
          },
          lime: { prep: "juiced" },
          garlic: { prep: "crushed" },
          "birds-eye-chili": {
            prep: "thinly sliced",
            alternatives: {
              "birds-eye-chili": { label: "Hotter", comment: "enough to bring tears" },
            },
          },
        },
      },
    },
    steps: {
      sauce: {
        title: "The sauce",
        body: [
          "Dissolve the sugar in the lukewarm water.",
          "Add [[dipping-sauce:fish-sauce|the fish sauce]], the lime juice, and the crushed garlic{{birds-eye-chili|, then the chile}}.",
          "Taste: not too salty, not too sweet.",
        ],
      },
      beef: {
        title: "The beef",
        body: [
          "Mix the beef with the minced garlic and [[rolls:fish-sauce|the fish sauce]].",
          "Let it marinate for 10 min.",
          "Sear it over high heat in the oil, barely 2 min: it should stay pink.",
        ],
        cook: { timer: { label: "10 min" } },
      },
      roll: {
        title: "The rolls",
        body: [
          "Unfold a noodle sheet.",
          "Lay on it a lettuce leaf, a few sprigs of herbs, and a spoonful of beef.",
          "Roll it up tight, without folding in the sides.",
        ],
      },
      serve: {
        title: "At the table",
        body: [
          "Lay the rolls side by side.",
          "Serve the sauce in little dishes: everyone dips their own, and goes back for more.",
        ],
      },
    },
    tip: "The sheets tear when they’re cold: steam them for ten seconds before rolling.",
    equipment: {
      wok: {
        name: "Skillet or wok",
        fallback: "Failing that, the biggest skillet in the kitchen.",
      },
      "dipping-bowls": dippingBowls,
    },
    changes: [
      "No broth: the noodle stays a sheet, rolled up",
      "Beef stir-fried with garlic instead of raw beef",
      "A dipping sauce made with fish sauce",
      "Another place: Ngũ Xã island, on Trúc Bạch Lake",
    ],
  },
  /* ===== Som tam ============================================================ */
  "som-tam": {
    short: "tam thai",
    lead: "A salad pounded more than tossed: green papaya, chile, lime, palm sugar, and fish sauce, in a clay mortar.",
    difficulty: "difficulty: easy, with a mortar",
    place: {
      label: "Khon Kaen",
      note: "the night market, where every som tam stall has its mortar",
    },
    story: {
      text: "Som tam comes from Laos and Isan, northeastern Thailand, where it is called tam mak hoong; the papaya itself came from the Americas with the sea trade of the 16th and 17th centuries. It reached Bangkok with Isan migrants in the mid-20th century, and the city made it som tam thai, sweeter, with peanuts and dried shrimp. The Isan version, som tam pu pla ra, keeps the fermented fish and the crab. It is pounded to order in a krok and eaten with sticky rice and grilled chicken. Its nickname, “pok pok,” mimics the sound of the pestle.",
      place: "Khon Kaen",
    },
    sketch: {
      caption: "som tam, krok and pestle",
      imageNote: "plate of som tam, krok and pestle, chiles",
    },
    cuts: { papaya: { what: "the papaya" } },
    ingredients: {
      base: {
        title: "At the bottom of the mortar",
        items: {
          "birds-eye-chili": {
            comment: "the fire of Isan",
            alternatives: {
              chili: {
                name: "long red chile",
                prep: "seeded",
                label: "Milder",
                comment: "the fragrance without the fire",
                rewrites: [{ from: "the chile", to: "the long red chile" }],
              },
            },
          },
          peanut: { note: "roasted, unsalted" },
          "palm-sugar": {
            prep: "grated",
            comment: "a sugar that smells of caramel",
            alternatives: {
              "brown-sugar": {
                comment: "less caramel",
                rewrites: [{ from: "the palm sugar", to: "the brown sugar" }],
              },
            },
          },
        },
      },
      bruise: {
        title: "What gets bruised",
        items: {
          "yardlong-bean": {
            prep: "in 1-inch pieces",
            comment: "the crunch that stands up to the pestle",
            alternatives: {
              "green-bean": {
                prep: "in pieces",
                comment: "a little more tender",
                rewrites: [{ from: "the beans", to: "the green beans" }],
              },
            },
          },
          tomato: { prep: "in wedges" },
        },
      },
      dressing: {
        title: "The dressing",
        items: {
          lime: { note: "nice and juicy", prep: "to squeeze, the rinds in the mortar" },
          "fish-sauce": {
            comment: "the salad’s salt",
            alternatives: { "soy-sauce": soyForFish("the fish sauce", "the light soy sauce") },
          },
        },
      },
      papaya: {
        title: "The papaya",
        note: "Firm and very green: a papaya turning yellow has lost its crunch.",
        items: {
          "green-papaya": {
            note: "very firm",
            prep: "in a coarse julienne",
            comment: "crisp, almost tasteless: it drinks the dressing",
            alternatives: {
              carrot: {
                prep: "in julienne",
                comment: "sweeter, less crisp",
                rewrites: [
                  { from: "Peel and seed the green papaya", to: "Peel the carrots" },
                  { from: "the papaya", to: "the carrots" },
                ],
              },
            },
          },
        },
      },
    },
    steps: {
      papaya: {
        title: "The papaya",
        body: [
          "[[green-papaya|Peel and seed the green papaya]].",
          "Cut into a coarse [[julienne|julienne]], long sticks barely 2 mm thick.",
          "Keep in cold water: everything only gets crisper.",
          "Drain just before pounding.",
        ],
      },
      base: {
        title: "Garlic and chile",
        body: "In the [[krok|krok]], [[pound|pound]] the garlic and [[birds-eye-chili|the chile]], ((until they form a coarse paste)).",
      },
      crunch: {
        title: "Sugar and crunch",
        body: [
          "Add [[palm-sugar|the palm sugar]]{{dried-shrimp|, the dried shrimp}}{{peanut|, the peanuts}}.",
          "Pound a few more times: the sugar melts, the rest barely breaks.",
        ],
      },
      bruise: {
        title: "Bruising",
        body: [
          "Add [[yardlong-bean|the beans]] and the tomato.",
          "Crush them just enough, ((until they release their juice)).",
        ],
      },
      dressing: {
        title: "The dressing",
        body: [
          "Squeeze the lime over the mortar.",
          "Drop the rinds in.",
          "Pour in [[fish-sauce|the fish sauce]].",
          "Taste from the tip of the spoon: sour, salty, sweet, hot — none should take over.",
        ],
      },
      toss: {
        title: "Papaya under the pestle",
        body: [
          "Add [[green-papaya|the papaya]].",
          "Pound with one hand, turn with the spoon in the other, barely a minute, ((until everything soaks it up without going soft)).",
          "Serve right away, the juice pooled on the plate.",
        ],
        cook: { timer: { label: "1 min" } },
      },
    },
    tip: "The papaya isn’t ground, it’s bruised. The pestle strikes, the spoon turns, in the same rhythm — that sound, “pok pok,” is what gave the salad its nickname.",
    equipment: {
      krok: {
        name: "Krok, the clay mortar and its pestle",
        fallback: "Failing that, a sturdy bowl and a rolling pin.",
      },
      shredder: {
        name: "Paring knife or julienne peeler",
        fallback: "Failing that, the coarse side of a box grater, in long strokes.",
      },
      spoon: {
        name: "A large spoon, for turning",
        fallback: "Failing that, a spatula will do.",
      },
    },
  },
  /* ===== Flamiche au maroilles ============================================= */
  "flamiche-au-maroilles": {
    short: "Maroilles yeast tart",
    lead: "A buttery yeast dough with wide slices of Maroilles pressed into it: it comes out of the oven golden, the cheese melted into the cream.",
    difficulty: "difficulty: easy, but the dough rises twice",
    place: {
      label: "Maroilles, Avesnois",
      note: "the village that gave the cheese its name; of its abbey, founded around 650 and destroyed in the Revolution, the mill and the tithe barn remain, now the house of the Avesnois regional nature park",
    },
    story: {
      text: "A specialty of the Avesnois and the Thiérache, the hedged farmland straddling the Nord and the Aisne, flamiche is made with the local cheese. Maroilles takes its name from the village of Maroilles and its abbey, whose monks, tradition says, were already ripening it in the 10th century. Protected as an appellation of origin since 1976, it keeps the square shape of the old molds cut from Thiérache wood. Flamiche is not Maroilles tart: it is made on a yeast dough with the slices of cheese pressed in, while the tart is built on shortcrust pastry. It is eaten piping hot, in wedges, with an endive salad and a local beer.",
      place: "Maroilles",
    },
    sketch: {
      caption: "flamiche, endives, and beer",
      imageNote: "golden flamiche in its tin, a wedge served, endives and beer",
    },
    postcard: {
      alt: "View of Maroilles from the riverbank: the large brick mill with stone window frames and a tall slate roof, its wheel at the edge of a willow-lined river; on the right, the long tithe barn; on the left, hedged meadows where cows graze, and in the distance the village and its church spire.",
      caption: "the abbey mill, in Maroilles",
      printed: "MAROILLES — The abbey mill",
    },
    ingredients: {
      dough: {
        title: "The dough",
        items: {
          milk: { prep: "lukewarm" },
          "fresh-yeast": {
            note: "from the chilled aisle",
            alternatives: {
              "dry-yeast": {
                note: "in a packet",
                rewrites: [{ from: "the yeast", to: "the dry yeast" }],
              },
            },
          },
          egg: { prep: "beaten" },
          butter: { prep: "melted" },
        },
      },
      topping: {
        title: "The topping",
        items: {
          maroilles: { note: "a mignon", prep: "sliced, the rind trimmed from the sides" },
          "black-pepper": { prep: "freshly ground" },
        },
      },
    },
    steps: {
      dough: {
        title: "The dough",
        body: [
          "Dissolve [[fresh-yeast|the yeast]] in the lukewarm milk with the sugar.",
          "Put the flour and salt in a large bowl, and make a well.",
          "Pour in the beaten egg and the melted butter, then the yeasted milk.",
          "[[knead|Knead]] for 10 minutes, ((until the dough is smooth and supple, and comes away from the fingers)).",
        ],
      },
      rise: {
        title: "The rise",
        body: "Cover with a towel and let rise for 1 hour in a warm place, ((until the dough has doubled in size)).",
        cook: { timer: { label: "1 hr" } },
      },
      cheese: {
        title: "The Maroilles",
        body: [
          "Trim the rind from the sides of [[maroilles|the Maroilles]], keeping the top and bottom.",
          "Cut it into slices half a centimeter thick.",
        ],
      },
      shape: {
        title: "Into the tin",
        body: [
          "Line the tart tin with parchment.",
          "Punch down the dough, then spread it into the tin with the fingertips, pushing up a small rim.",
          "Spread the crème fraîche over it, and pepper generously.",
          "Press the slices of Maroilles into the dough, packed close together.",
        ],
      },
      proof: {
        title: "The second rise",
        body: [
          "Let rise for another 30 minutes, ((until the dough puffs up around the cheese)).",
          "Meanwhile, preheat the oven to [[oven:200]].",
        ],
        cook: { timer: { label: "30 min" } },
      },
      bake: {
        title: "Into the oven",
        body: [
          "Bake for 25 minutes, ((until the dough is golden and the cheese melted and bubbling)).",
          "Serve piping hot, cut into wedges.",
        ],
        cook: { timer: { label: "25 min" } },
      },
    },
    tip: "If the cheese is still pale at the end of baking, slide the flamiche under the broiler for 2 minutes: it should bubble and brown in spots.",
    equipment: {
      "mixing-bowl": { name: "A large bowl" },
      "tart-tin": {
        name: "A 28 cm tart tin",
        fallback: "Failing that, a 26 cm cake pan.",
      },
    },
  },
  /* ===== Pão de queijo ====================================================== */
  "pao-de-queijo": {
    short: "little cheese breads",
    family: { name: "pão de queijo" },
    lead: "Little cheese breads, crisp outside and chewy within: cassava starch scalded with boiling milk, without a gram of wheat flour.",
    difficulty: "difficulty: easy, but hands get sticky",
    place: {
      label: "Mercado Central, Belo Horizonte",
      note: "the downtown market, founded in 1929 and bought by its merchants in 1964: some 400 shops, about fifty of them cheese shops, and counters where pão de queijo comes hot, with a coffee",
    },
    story: {
      text: "Pão de queijo comes from Minas Gerais, where wheat was imported, scarce, and dear: cassava starch, polvilho, took its place. Its origin isn’t documented: one story has it born on the dairy farms of the 18th century, but it barely shows up in archives or recipe notebooks before the 20th. The cheese it calls for, queijo minas artesanal, has been registered as Brazilian heritage since 2008 and inscribed on UNESCO’s list of intangible cultural heritage since 2024. It is eaten hot, at breakfast or with afternoon coffee, alongside a cafezinho; in Minas bakeries it is the best seller after the pão francês. Common across Brazil since the 1950s, sold frozen and exported since the 1990s, it even has its own day, August 17.",
      place: "Mercado Central, Belo Horizonte",
    },
    sketch: {
      caption: "pães de queijo and cafezinho",
      imageNote: "basket of golden cheese breads, cafezinho",
    },
    postcard: {
      alt: "An old real-photo postcard, in sepia: a steep cobbled street in Ouro Preto, lined with colonial houses with sash windows and iron balconies; on the left, a stone staircase climbs to an upper floor; two boys, one in a hat, lean against the wall on the right; a green hill behind",
      caption: "Ouro Preto, rua do Paraná, December 1923",
      credit:
        "Unknown author, December 1923 · Museu Paulista (USP), via Wikimedia Commons · public domain",
    },
    ingredients: {
      scald: {
        title: "The scald",
        items: {
          "tapioca-starch": {
            note: "sold as tapioca flour in Asian groceries",
            comment: "a softer crumb, and easy to find",
            alternatives: {
              "sour-cassava-starch": {
                note: "from a Brazilian grocery",
                comment:
                  "the ideal, Minas’s own: fermented, it gives more crust, a stretchier crumb, and a hint of tang",
                rewrites: [{ from: "the tapioca starch", to: "the polvilho azedo" }],
              },
            },
          },
        },
      },
      dough: {
        title: "The dough",
        items: {
          comte: {
            prep: "grated",
            comment: "it melts without turning greasy",
            alternatives: {
              "minas-cheese": {
                prep: "coarsely grated",
                note: "from a Brazilian grocery",
                comment: "the half-cured cheese of Minas",
                rewrites: [{ from: "the Comté", to: "the queijo meia-cura" }],
              },
            },
          },
          parmesan: { prep: "freshly grated" },
        },
      },
    },
    steps: {
      scald: {
        title: "Scald the starch",
        body: [
          "Mix [[tapioca-starch|the tapioca starch]] and the salt in a large bowl.",
          "Bring the milk, water, and oil to a boil.",
          "[[scald-starch|Pour them over the starch all at once]].",
          "Stir hard with a wooden spoon, ((until the dough is lumpy, translucent in places, with no dry starch left)).",
        ],
      },
      cheese: {
        title: "The cheese",
        body: [
          "Let the dough cool for about 10 minutes: hot, it would cook the eggs and melt the cheese.",
          "Add [[comte|the Comté]] and the grated Parmesan, and mix well.",
        ],
        cook: { timer: { label: "10 min" } },
      },
      eggs: {
        title: "The eggs, one at a time",
        body: [
          "Add the eggs one at a time, [[knead|kneading]] by hand after each: easier than with a spoon.",
          "Or work them in with a stand mixer, paddle on low: easier still.",
          "The dough sticks — that’s normal; if it cracks instead of sticking, add one more egg.",
        ],
      },
      shape: {
        title: "The balls",
        body: [
          "Preheat the oven to [[oven:180]].",
          "If the dough is too sticky to roll, chill it for half an hour.",
          "With oiled hands, roll balls the size of a walnut.",
          "Set them on a sheet lined with parchment, 2 cm apart: they puff.",
        ],
      },
      bake: {
        title: "Into the oven",
        body: [
          "Bake for 15 to 20 minutes, ((until the pães de queijo are round and barely golden)).",
          "Eat them within 5 minutes, without getting burned.",
        ],
        cook: { timer: { label: "18 min" } },
      },
    },
    tip: "Before baking, let the balls dry a little in the open air — or overnight in the fridge, the sheet covered with a towel: their surface firms up, and a thicker crust forms in the oven.",
    equipment: {
      saucepan: { name: "A saucepan" },
      "mixing-bowl": { name: "A large bowl" },
      "wooden-spoon": { name: "A wooden spoon" },
      grater: {
        name: "A grater",
        fallback: "Failing that, cheese already grated, as dry as possible.",
      },
      "baking-sheet": {
        name: "A baking sheet",
        fallback: "Failing that, the oven’s drip pan, lined with parchment.",
      },
    },
  },
  /* ===== Pão de queijo recheado ============================================= */
  "pao-de-queijo-recheado": {
    short: "filled",
    lead: "The bakery pão de queijo, the size of a golf ball, with a heart of fresh cheese that runs at the first bite.",
    difficulty: "difficulty: a little patience to seal each ball properly",
    place: {
      label: "Belo Horizonte",
      note: "the capital of Minas Gerais, where padarias and lanchonetes sell pão de queijo plain or filled",
    },
    story: {
      text: "Pão de queijo recheado is a recent variation, the bakeries’ and snack bars’: no source dates its origin. It is filled with requeijão cremoso, doce de leite, guava paste, or calabresa sausage, and in Belo Horizonte specialty shops offer dozens of them. The best-known requeijão cremoso, Catupiry, was born in 1911 in Lambari, in southern Minas Gerais, in the home of an Italian immigrant couple, Mário Silvestrini and his wife. Its name comes from Tupi and means “excellent.” The frozen-food industry now sells filled versions, ready to bake.",
      place: "Belo Horizonte",
    },
    sketch: {
      caption: "the runny heart",
      imageNote: "pão de queijo split open, melting center",
    },
    ingredients: {
      filling: {
        title: "The filling",
        note: "Well chilled, it slips into the dough without spreading.",
        items: {
          "cream-cheese": {
            note: "plain, nice and firm",
            alternatives: {
              requeijao: {
                comment: "the ideal: the bakeries’ own, milder and meltier",
                rewrites: [{ from: "the cream cheese", to: "the requeijão" }],
              },
            },
          },
          chives: { prep: "snipped" },
        },
      },
    },
    steps: {
      filling: {
        title: "The filling",
        body: [
          "{{chives|Mix [[cream-cheese|the cream cheese]] with the snipped chives.}}",
          "Put the filling in the freezer for 30 minutes: cold and firm, it doesn’t spread or leak in the oven.",
        ],
        cook: { timer: { label: "30 min" } },
      },
      ready: {
        title: "Before shaping",
        body: [
          "Preheat the oven to [[oven:180]].",
          "If the dough is too sticky, chill it for half an hour.",
        ],
      },
      shape: {
        title: "The filled balls",
        body: [
          "With oiled hands, flatten a piece of dough the size of a golf ball into a little cup in the palm.",
          "Set a teaspoon of well-chilled filling in the middle.",
          "Pinch the dough shut all around, leaving no gap.",
          "Roll the ball to smooth it.",
          "Set the balls on a sheet lined with parchment, 3 cm apart.",
        ],
      },
      bake: {
        body: [
          "Bake for about 25 minutes, ((until nicely golden)).",
          "Let them rest for 5 minutes before biting in: the filling is scalding hot.",
        ],
        cook: { timer: { label: "25 min" } },
      },
    },
    changes: [
      "A heart of chive cream cheese, tucked into each ball",
      "Balls the size of a golf ball instead of a walnut",
      "25 minutes in the oven instead of 15 to 20",
    ],
  },
  /* ===== Laab moo — the mother ============================================== */
  "laab-moo": {
    short: "with pork",
    family: { name: "laab" },
    lead: "The Lao party dish: hand-chopped pork seasoned with padaek and toasted sticky rice, buried in fresh herbs, and pinched up with a ball of sticky rice.",
    difficulty: "difficulty: easy, once the rice is toasted and pounded",
    place: {
      label: "Luang Prabang",
      note: "the town of the former royal palace, whose cook, Phia Sing, left recipes published in 1981 that include three laabs: fish, wild chicken and water buffalo",
    },
    story: {
      text: "Laab is the dish of the Lao people, in Laos and in Isan, Thailand’s northeast, where most people are ethnic Lao. Its origins are undated: in his Voyage dans le Laos, published in 1895, the French explorer Étienne Aymonier already called it their favorite dish, fresh fish chopped with lemongrass leaves, fermented fish and chile. In Lao, laab also means luck, so it turns up at every celebration: Pi Mai, the Lao New Year, the baci, weddings, housewarmings. It is eaten just warm, with a plate of raw vegetables and herbs and sticky rice rolled into a ball in the palm of the hand to pinch it up. Considered the national dish of Laos, it has been on UNESCO’s Representative List of the Intangible Cultural Heritage of Humanity since December 1, 2026, as “a culinary symbol of Lao cultural identity.” The Lao diaspora has carried it as far as the United States, where it is often spelled larb.",
      place: "Luang Prabang",
    },
    sketch: {
      caption: "laab moo and its basket of sticky rice",
      imageNote:
        "a plate of laab bristling with herbs, a basket of sticky rice, cabbage and yardlong beans",
    },
    postcard: {
      alt: "An old two-tone lithograph in sepia: Luang Prabang seen from the far bank of the Mekong; the town’s roofs rise at the foot of Phou Si hill, topped by its stupa, before a range of mountains; pirogues on the river, fishing weirs on a sandbank, two men standing on the bank in the foreground; printed at the top, “Laos siamois,” at the foot, “Ville de Luang-Prabang”",
      caption: "Luang Prabang from the Mekong, 1867",
      credit:
        "Louis Delaporte (drawing), Eugène Cicéri (lithograph), 1873 · Getty Research Institute, via Internet Archive · public domain",
    },
    ingredients: {
      rice: {
        title: "The sticky rice",
        items: { "sticky-rice": { prep: "soaked the night before" } },
      },
      "khao-khua": {
        title: "The khao khua",
        note: "Raw sticky rice, dry-toasted then pounded: the scent of the laab.",
        items: { "sticky-rice": { prep: "raw, to toast and pound" } },
      },
      meat: {
        title: "The pork",
        items: {
          pork: { note: "shoulder", prep: "chopped by hand" },
          "pork-skin": { prep: "boiled, in strips, as in Laos" },
          "pork-liver": { prep: "thinly sliced, blanched" },
        },
      },
      seasoning: {
        title: "The seasoning",
        items: {
          padaek: {
            note: "cooked, from a jar",
            comment: "the laab’s salt and depth",
            alternatives: {
              "fish-sauce": {
                comment: "cleaner, less deep",
                rewrites: [
                  { from: "the padaek", to: "the fish sauce" },
                  { from: "of padaek", to: "of fish sauce" },
                ],
              },
              "soy-sauce": {
                label: "No fish",
                comment: "sweeter, salt a little more",
                rewrites: [
                  { from: "the padaek", to: "the light soy sauce" },
                  { from: "of padaek", to: "of soy sauce" },
                ],
              },
            },
          },
          lime: { prep: "juiced" },
          "chili-flakes": {
            comment: "the gentler dose",
            alternatives: {
              "chili-flakes": { label: "Hotter", comment: "the Lao dose" },
              "espelette-pepper": { label: "Milder", comment: "fruity, barely hot" },
            },
          },
          "birds-eye-chili": {
            prep: "whole, on the side",
            comment: "everyone adds heat to taste",
            alternatives: {
              "birds-eye-chili": {
                label: "Hotter",
                prep: "sliced into the laab",
                comment: "as in Laos",
                rewrites: [
                  {
                    from: "Keep the fresh chiles whole: everyone can bite into them on the side.",
                    to: "Slice the fresh chiles and mix them into the laab.",
                  },
                ],
              },
            },
          },
        },
      },
      garlic: {
        title: "The fried garlic",
        note: "As in northern Laos: a golden crunch over the herbs.",
        items: { garlic: { prep: "sliced" } },
      },
      herbs: {
        title: "The herbs",
        note: "At the last moment, over the cooled meat: they mustn’t wilt.",
        items: {
          shallot: { prep: "thinly sliced" },
          scallion: { prep: "in rounds" },
          cilantro: { prep: "chopped" },
          mint: { prep: "picked" },
          "banana-flower": {
            note: "fresh, or in brine",
            prep: "thinly sliced, in lemon water",
          },
        },
      },
      side: {
        title: "The plate on the side",
        note: "Raw vegetables and herbs, to crunch between bites.",
        items: {
          cabbage: { prep: "in wedges" },
          cucumber: { prep: "in sticks" },
          "yardlong-bean": {
            prep: "in lengths",
            alternatives: {
              "green-bean": {
                comment: "more tender",
                rewrites: [{ from: "the yardlong beans", to: "the green beans" }],
              },
            },
          },
          culantro: { name: "culantro" },
        },
      },
    },
    steps: {
      rice: {
        title: "The sticky rice",
        body: [
          "The night before, cover the [[rice:sticky-rice|sticky rice]] with cold water and let it soak overnight, at least 4 hr.",
          "Drain it and spread it in the [[sticky-rice-steamer|sticky rice basket]], set over its pot of boiling water.",
          "Cover and steam for 25 min.",
          "Halfway through, flip the rice over in one block.",
          "Keep it in its basket, under a cloth.",
        ],
        cook: { timer: { label: "25 min" } },
      },
      "khao-khua": {
        title: "The khao khua",
        body: [
          "[[dry-toast|Dry-toast]] the [[khao-khua:sticky-rice|raw sticky rice]] in the wok over medium heat for 8 to 10 min, stirring constantly, ((until hazelnut brown and smelling of popcorn)).",
          "Let it cool.",
          "[[pound|Pound it]] in the mortar, ((until it turns to a coarse powder, like sand)).",
        ],
        cook: { timer: { label: "10 min" } },
      },
      skin: {
        title: "The pork skin",
        body: [
          "Boil the [[pork-skin|pork skin]] in a pot of salted water for 30 min, ((until a knife goes through it without resistance)).",
          "Drain it and let it cool.",
          "Cut it into thin strips.",
        ],
        cook: { timer: { label: "30 min" } },
      },
      liver: {
        title: "The liver",
        body: "Drop the [[pork-liver|liver]] into boiling water for 1 min, just long enough to firm up, then drain it.",
        cook: { timer: { label: "1 min" } },
      },
      garlic: {
        title: "The fried garlic",
        body: [
          "Fry the [[garlic:garlic|garlic]] in the [[neutral-oil|oil]] over low heat for 3 min, ((until pale gold and crisp)).",
          "Drain it on paper towels.",
        ],
        cook: { timer: { label: "3 min" } },
      },
      chop: {
        title: "The chop",
        body: [
          "Cut the [[pork|pork]] into strips.",
          "[[hand-chop|Chop it with the cleaver]], every which way, ((until it is a coarse, airy mince)).",
          "Or have the butcher grind it coarse.",
        ],
      },
      cook: {
        title: "The cooking",
        body: [
          "Put the mince in the dry wok with the [[meat:water|water]] over medium heat.",
          "Stir for 4 to 5 min, breaking up the lumps with the spatula, ((until the meat has lost its pink — no longer: it should stay tender)).",
          "Off the heat, let it cool for 5 min.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      season: {
        title: "The seasoning",
        body: [
          "Add [[padaek|the padaek]]{{lime|, the lime juice}}, the [[chili-flakes|chile flakes]]{{msg|, the MSG}}{{pork-skin|, the strips of pork skin}}{{pork-liver|, the liver}}, and mix.",
          "Add the khao khua: it soaks up the juices.",
          "Taste and adjust with a splash [[padaek|of padaek]], ((until the laab is salty, tart and smoky)).",
          "[[birds-eye-chili|Keep the fresh chiles whole: everyone can bite into them on the side.]]",
        ],
      },
      herbs: {
        title: "The herbs",
        body: [
          "At the last moment, add the [[herbs:shallot|shallot]], the [[scallion|scallions]], the [[cilantro|cilantro]] and the mint.",
          "{{banana-flower|Add the drained banana blossom.}}",
          "{{garlic|Scatter over the fried garlic.}}",
          "Toss without crushing.",
        ],
      },
      serve: {
        title: "Serving",
        body: [
          "Serve the laab warm or at room temperature.",
          "Set out alongside the sticky rice in its basket, the cabbage, the cucumber and [[yardlong-bean|the yardlong beans]]{{culantro|, and the [[culantro|culantro]] leaves}}.",
          "At the table, take a pinch of rice and roll it into a ball in the palm of the hand.",
          "Pinch up the laab with the ball; a cabbage leaf makes a spoon.",
        ],
      },
    },
    tip: "Toast the rice to a hazelnut brown, never paler: that’s what gives the laab its popcorn scent. Pounded coarse, it crunches between the teeth. It keeps for weeks somewhere dry, so toast a jar ahead.",
    equipment: {
      ...laabUtensils,
      cleaver: {
        name: "Cleaver or large knife",
        fallback: "Failing that, have the butcher grind the pork coarse.",
      },
    },
  },
  /* ===== Laab kai — chicken, Luang Prabang's grilled paste ===================== */
  "laab-kai": {
    short: "with chicken and a grilled paste",
    lead: "The laab of Luang Prabang: hand-chopped chicken, bound with a paste of grilled eggplant, shallot and chile, and a ladle of broth.",
    difficulty: "difficulty: medium, for the grilled paste and the broth",
    place: {
      label: "Royal Palace, Luang Prabang",
      note: "the former royal palace, Haw Kham, built from 1904 and now Luang Prabang’s National Museum: Phia Sing ran its kitchens and the court’s ceremonies",
    },
    story: {
      text: "Laab is also made with chicken, as it is with duck, fish or mushrooms. Phia Sing, head of the kitchens at the royal palace in Luang Prabang and its master of ceremonies, left a recipe made with wild chicken, lap kai pa. He bound it with a kheuang lap, “the ingredients for the lap”: dried chiles grilled until brittle, shallots, garlic and small round eggplants seared over embers, pounded with galangal; he loosened it with a broth made without fish sauce. He wrote his recipes down at the end of his life, in 1967; the British diplomat Alan Davidson published them in 1981 as Traditional Recipes of Laos.",
      place: "Haw Kham, Luang Prabang",
    },
    sketch: {
      caption: "laab kai and its kheuang lap",
      imageNote: "chicken laab, a mortar and grilled eggplants",
    },
    ingredients: {
      broth: {
        title: "The broth",
        items: { "chicken-giblets": { note: "liver and gizzard", prep: "as in Luang Prabang" } },
      },
      paste: {
        title: "The kheuang lap",
        note: "Dry-grilled, then pounded: Luang Prabang’s paste.",
        items: {
          "dried-red-chili": {
            comment: "the gentler dose",
            alternatives: {
              "dried-red-chili": {
                label: "Hotter",
                comment: "Phia Sing’s dose",
                rewrites: [
                  {
                    from: "Add the dried chile for the last 2 minutes.",
                    to: "Add the dried chiles for the last 2 minutes.",
                  },
                ],
              },
              "espelette-pepper": {
                label: "Milder",
                comment: "pounded without grilling",
                rewrites: [
                  {
                    from: "Add the dried chile for the last 2 minutes.",
                    to: "The Espelette pepper goes straight into the mortar.",
                  },
                ],
              },
            },
          },
          shallot: { prep: "unpeeled" },
          garlic: { prep: "unpeeled" },
          "thai-eggplant": {
            note: "small and round",
            comment: "a bitterness that stands up to the chile",
            alternatives: {
              eggplant: {
                prep: "in thick slices",
                comment: "milder, less bitter",
                rewrites: [{ from: "the eggplants", to: "the eggplant slices" }],
              },
            },
          },
        },
      },
      meat: {
        title: "The chicken",
        items: { chicken: { note: "boneless thighs", prep: "chopped by hand" } },
      },
      herbs: { items: { "makrut-lime-leaf": { prep: "in fine strips" } } },
    },
    steps: {
      broth: {
        title: "The broth",
        body: [
          "Put the [[chicken-carcass|carcass]]{{chicken-giblets| and the giblets}} in a saucepan with the [[broth:water|water]].",
          "Bring to a bare simmer, then let it [[simmer|simmer]] for 20 min, [[skim|skimming]].",
          "Keep the broth.",
          "{{chicken-giblets|Thinly slice the liver and gizzard.}}",
        ],
        cook: { timer: { label: "20 min" } },
      },
      paste: {
        title: "The kheuang lap",
        body: [
          "Put the [[galangal|galangal]], the [[paste:shallot|shallots]] and the [[paste:garlic|garlic]] in their skins, and [[thai-eggplant|the eggplants]] in the very hot wok, without fat.",
          "[[dry-toast|Dry-grill them]] for 10 min, turning them, ((until charred in spots and fragrant)).",
          "[[dried-red-chili|Add the dried chile for the last 2 minutes.]]",
          "Peel the shallots and garlic.",
          "[[pound|Pound]] everything in the mortar, ((until it turns to a coarse paste)).",
        ],
        cook: { timer: { label: "10 min" } },
      },
      chop: {
        body: [
          "Cut the [[chicken|chicken]] into strips.",
          "[[hand-chop|Chop it with the cleaver]], every which way, ((until it is a coarse, airy mince)).",
        ],
      },
      cook: {
        body: [
          "Put the mince in the wok with 100 ml of broth over medium heat.",
          "Stir for 4 to 5 min, breaking up the lumps, ((until it turns white)).",
          "Off the heat, let it cool for 5 min.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      season: {
        body: [
          "Add the kheuang lap, [[padaek|the padaek]]{{lime|, the lime juice}}{{msg|, the MSG}}{{chicken-giblets|, the sliced giblets}} and 4 tbsp of broth, and mix.",
          "Add the khao khua: it soaks up the juices.",
          "Taste and adjust with a splash [[padaek|of padaek]].",
          "[[birds-eye-chili|Keep the fresh chiles whole: everyone can bite into them on the side.]]",
        ],
      },
      herbs: {
        body: [
          "At the last moment, add the [[herbs:shallot|shallot]], the [[scallion|scallions]], the [[cilantro|cilantro]], the mint and the [[makrut-lime-leaf|makrut lime]].",
          "{{banana-flower|Add the drained banana blossom.}}",
          "{{garlic|Scatter over the fried garlic.}}",
          "Toss without crushing.",
        ],
      },
    },
    changes: [
      "Chicken thighs chopped by hand, in place of the pork",
      "A quick carcass broth, a ladle of which keeps the laab moist",
      "The kheuang lap: galangal, dried chile, shallot, garlic and eggplants dry-grilled, then pounded",
      "The fried garlic in from the start, and makrut lime leaves",
      "The liver and gizzard one click away, left out at first",
    ],
    equipment: {
      ...laabUtensils,
      cleaver: {
        name: "Cleaver or large knife",
        fallback: "Failing that, have the butcher grind the chicken coarse.",
      },
    },
  },
  /* ===== Laab ped — duck, its skin rendered crisp ============================== */
  "laab-ped": {
    short: "with duck and crisp skin",
    lead: "Duck laab: the meat chopped by hand, seared with garlic in its own fat, seasoned with padaek and toasted sticky rice, lifted with makrut lime, and its skin rendered until crisp, scattered over the herbs.",
    difficulty: "difficulty: easy; patience for the skin",
    story: {
      text: "UNESCO’s listing names duck among the things laab is made from, along with chicken, pork, fish, mushrooms and ant eggs. In Laos, it belongs on festive tables, alongside fish, beef and turkey laabs. In Isan, across the Mekong, the raw meat is first kneaded with lime juice and mak kok, a sour wild fruit, then seared in an instant in a broth made from its bones. There it is often crowned with its skin, chiles and makrut lime leaves, all fried. It also has a raw cousin, blood laab: fresh duck blood, seasoned with fish sauce and thinned with water, poured over a mince of liver and herbs.",
      place: "Luang Prabang",
    },
    sketch: {
      caption: "laab ped and its crisp skin",
      imageNote:
        "a plate of duck laab strewn with strips of golden skin and makrut lime, a basket of sticky rice",
    },
    ingredients: {
      meat: {
        title: "The duck",
        items: {
          duck: { note: "breasts, skin on", prep: "the skin set aside, the meat chopped by hand" },
          garlic: { prep: "sliced" },
          "duck-giblets": {
            note: "liver, gizzards and hearts",
            prep: "sliced, blanched, as in Laos and Isan",
          },
        },
      },
      herbs: { items: { "makrut-lime-leaf": { prep: "in fine strips" } } },
    },
    steps: {
      "duck-skin": {
        title: "The skin",
        body: [
          "Remove the skin from the [[duck|duck breasts]] by sliding the knife between it and the meat, then keep the meat in the fridge.",
          "Cut the skin into 5 mm strips.",
          "Put them in the cold wok over medium heat.",
          "Let them render for 12 min, stirring now and then, ((until golden and crisp)).",
          "Drain them on paper towels; keep 2 tbsp of fat in the wok.",
        ],
        cook: { timer: { label: "12 min" } },
      },
      giblets: {
        title: "The giblets",
        body: [
          "Trim the [[duck-giblets|giblets]]: peel the tough lining off the gizzards.",
          "Slice them thinly.",
          "[[blanch|Blanch them]] for 3 min in a saucepan of salted boiling water, then drain them.",
        ],
        cook: { timer: { label: "3 min" } },
      },
      chop: {
        body: [
          "Cut the meat of the [[duck|duck breasts]] into strips.",
          "[[hand-chop|Chop it with the cleaver]], every which way, ((until it is a coarse, airy mince)).",
        ],
      },
      cook: {
        body: [
          "Put the wok back over medium heat, with its fat, and cook the [[meat:garlic|garlic]] in it for 1 min, until pale gold.",
          "Add the mince and the [[meat:water|water]].",
          "Stir for 3 to 4 min, breaking up the lumps, ((until the meat has lost its red — no longer: it should stay tender)).",
          "Off the heat, let it cool for 5 min.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      season: {
        body: [
          "Add [[padaek|the padaek]]{{lime|, the lime juice}}, the [[chili-flakes|chile flakes]]{{msg|, the MSG}}{{duck-giblets|, the giblets}}, and mix.",
          "Add the khao khua: it soaks up the juices.",
          "Taste and adjust with a splash [[padaek|of padaek]], ((until the laab is salty, tart and smoky)).",
          "[[birds-eye-chili|Keep the fresh chiles whole: everyone can bite into them on the side.]]",
        ],
      },
      herbs: {
        body: [
          "At the last moment, add the [[herbs:shallot|shallot]], the [[scallion|scallions]], the [[cilantro|cilantro]], the mint and the [[makrut-lime-leaf|makrut lime]].",
          "{{banana-flower|Add the drained banana blossom.}}",
          "Toss without crushing.",
          "Scatter over the crisp skin.",
        ],
      },
    },
    tip: "Put the skin into the wok while it’s still cold, over medium heat, never high: it has to render before it browns. Too hot, it browns outside and stays rubbery inside. Keep the rest of the fat in a jar: it will fry vegetables.",
    equipment: {
      ...laabUtensils,
      cleaver: {
        name: "Cleaver or large knife",
        fallback: "Failing that, a food processor, in short pulses: a coarse mince, never a puree.",
      },
    },
    changes: [
      "Duck breasts chopped by hand, in place of the pork",
      "Their skin, rendered until crisp, scattered over at the last moment",
      "The garlic cooked in the duck fat, before the meat",
      "Makrut lime leaves, with the herbs",
      "The liver, gizzards and hearts one click away, left out at first",
    ],
  },
  /* ===== Laab pa — freshwater fish, cooked, with a grilled paste ================ */
  "laab-pa": {
    short: "with freshwater fish",
    lead: "The laab of the rivers: fish chopped by hand, bound with a paste of charred garlic, shallots and eggplants and a broth of its skin, cooked in the wok until dry yet juicy.",
    difficulty: "difficulty: medium, for the hand-chopping and the grilled paste",
    place: {
      label: "Luang Namtha",
      note: "the town on the Nam Tha, in northern Laos: a cookbook from the town, Food from Northern Laos (2010), gives this cooked fish laab, its paste grilled over embers",
    },
    story: {
      text: "Laab is also made with fish, and fresh fish chopped with fermented fish, lemongrass and chile is what the explorer Étienne Aymonier was already describing in 1895. Phia Sing, head of the kitchens at the royal palace in Luang Prabang, left a raw version, lap pa keng: the flesh of a barb, chopped then pounded in the mortar, salted with padaek, its skin chopped and mixed into the laab. Raw fish laab is still eaten in Laos and Isan; but raw freshwater fish there carries the liver fluke, a parasite the World Health Organization links to bile duct cancer, and it advises cooking the fish thoroughly. In Luang Namtha, a cookbook from the town, Food from Northern Laos (2010), cooks it in the wok, bound with a paste of garlic, shallots and small eggplants charred over embers, and a broth of its skin. Today, Laos farms more and more tilapia, in cages, in the Mekong and its tributaries.",
      place: "Luang Namtha",
    },
    sketch: {
      caption: "laab pa and charred eggplants",
      imageNote:
        "a plate of fish laab bristling with herbs, small round charred eggplants, a basket of sticky rice, cucumber",
    },
    postcard: {
      alt: "The Nam Tha River, wide and slow, curving between banks of bamboo and tall grasses in the golden light of late afternoon; a long wooden boat moored on a sandbank, wooden houses on stilts under the trees, green rice paddies on the valley floor, and wooded ridges on the horizon",
      caption: "the Nam Tha, late in the afternoon",
      printed: "LUANG NAMTHA — The Nam Tha River",
    },
    ingredients: {
      broth: {
        title: "The broth",
        note: "With the fillets’ skin: a few spoonfuls bind the laab.",
        items: {
          "fish-bones": { note: "heads and bones, from the fishmonger" },
          lemongrass: { prep: "crushed" },
        },
      },
      paste: {
        title: "The grilled paste",
        note: "Charred dry, then pounded: the smoky taste of fish laab.",
        items: {
          shallot: { prep: "unpeeled" },
          garlic: { prep: "unpeeled" },
          "thai-eggplant": {
            note: "small and round",
            prep: "halved",
            comment: "a bitterness that stands up to the chile",
            alternatives: {
              eggplant: {
                prep: "in thick slices",
                comment: "milder, less bitter",
                rewrites: [{ from: "the eggplants", to: "the eggplant slices" }],
              },
            },
          },
        },
      },
      meat: {
        title: "The fish",
        items: {
          tilapia: {
            note: "fillets, skin on",
            prep: "chopped by hand",
            alternatives: {
              "pike-perch": {
                note: "fillets, skin on, boned",
                comment: "firmer flesh, a more delicate taste",
                rewrites: [{ from: "tilapia fillets", to: "zander fillets" }],
              },
            },
          },
        },
      },
      seasoning: {
        items: {
          padaek: {
            alternatives: {
              "fish-sauce": {
                comment: "cleaner, less deep",
                rewrites: [
                  { from: "the padaek", to: "the fish sauce" },
                  { from: "of padaek", to: "of fish sauce" },
                ],
              },
            },
          },
        },
      },
      herbs: {
        note: "At the last moment, over the cooled fish: they mustn’t wilt.",
        items: { "vietnamese-coriander": { prep: "picked" } },
      },
    },
    steps: {
      broth: {
        title: "The broth",
        body: [
          "Skin the fillets, then keep the fillets in the fridge.",
          "Put the skin{{fish-bones|, the [[fish-bones|trimmings]]}}, the [[lemongrass|lemongrass]] and the [[makrut-lime-leaf|makrut lime leaves]] in a saucepan with the [[broth:water|water]].",
          "Bring to a bare simmer, then let it [[simmer|simmer]] for 15 min, [[skim|skimming]].",
          "Strain the broth.",
          "Keep the skin and chop it: it goes into the laab.",
        ],
        cook: { timer: { label: "15 min" } },
      },
      paste: {
        title: "The grilled paste",
        body: [
          "Put the [[galangal|galangal]], the [[paste:shallot|shallots]] and the [[paste:garlic|garlic]] in their skins, and [[thai-eggplant|the eggplants]] in the very hot wok, without fat.",
          "[[dry-toast|Dry-grill them]] for 10 min, turning them, ((until their skins blacken and their flesh is tender)).",
          "Peel the shallots and garlic.",
          "[[pound|Pound]] everything in the mortar, [[thai-eggplant|the eggplants]] skin and all, ((until it turns to a black paste)).",
        ],
        cook: { timer: { label: "10 min" } },
      },
      chop: {
        body: [
          "Cut the [[tilapia|tilapia fillets]] into pieces.",
          "[[hand-chop|Chop them with the cleaver]], every which way, folding them over on themselves again and again, ((until they are a coarse, airy mince)).",
        ],
      },
      cook: {
        body: [
          "Mix the chopped fish, the grilled paste, the chopped skin and 5 tbsp of broth.",
          "Spread the mixture in the dry wok over medium heat.",
          "Stir for 5 to 6 min, pressing it with the spatula, ((until the fish is white and opaque all the way through: the laab should be dry, yet juicy)).",
          "Off the heat, let it cool for 5 min.",
        ],
        cook: { timer: { label: "6 min" } },
      },
      season: {
        body: [
          "Add [[padaek|the padaek]]{{lime|, the lime juice}} and 4 tbsp of broth.",
          "Add the khao khua: it soaks up the juices.",
          "Taste and adjust with a splash [[padaek|of padaek]], ((until the laab is salty, smoky and toasty)).",
          "[[birds-eye-chili|Keep the fresh chiles whole: everyone can bite into them on the side.]]",
        ],
      },
      herbs: {
        body: [
          "At the last moment, add the [[scallion|scallions]], the [[cilantro|cilantro]] and the mint.",
          "{{vietnamese-coriander|Add the [[vietnamese-coriander|Vietnamese coriander]].}}",
          "{{garlic|Scatter over the fried garlic.}}",
          "Toss without crushing.",
        ],
      },
    },
    tip: "Chop the fish with the cleaver, folding it over on itself again and again: a coarse, airy mince that the wok cooks in a few minutes. Cook it until it is white at the center, with nothing translucent left.",
    equipment: {
      ...laabUtensils,
      cleaver: { name: "Cleaver", fallback: "Failing that, a large, very sharp knife." },
    },
    changes: [
      "Freshwater fish chopped by hand, coarse and airy, in place of the pork",
      "A paste of garlic, shallots, galangal and small eggplants charred dry, then pounded",
      "A broth of its skin, with lemongrass and makrut lime, a few spoonfuls of which bind the laab",
      "Cooked in the wok until dry yet juicy",
      "Vietnamese coriander with the herbs; no dried chile, pork skin or liver",
    ],
  },
  /* ===== Laab tao hu — fried tofu, vegan ======================================== */
  "laab-tao-hu": {
    short: "with fried tofu, vegan",
    lead: "A vegetarian version of laab: tofu fried until golden, then chopped by hand, salted with soy sauce, scented with toasted sticky rice and fresh herbs.",
    difficulty: "difficulty: easy, once the tofu is fried",
    place: {
      label: "Luang Prabang",
      note: "the town of the former royal palace: one of its cooking schools presents tofu laab as its vegetarian version of the national dish, with fresh herbs, bean sprouts and lime",
    },
    story: {
      text: "Laab isn’t made only with meat or fish: UNESCO, which inscribed it in 2026, counts mushrooms among the things it is made from. Tofu laab, laab tao hu, is a vegetarian version of it. In 2010, a cookbook from Luang Namtha, Food from Northern Laos, gave its recipe: firm tofu fried until golden, then chopped coarse by hand. With neither padaek nor fish sauce, light soy sauce salts it, as it stands in for them in vegetarian dishes in Laos. It is eaten like every other laab, with sticky rice and raw vegetables.",
      place: "Luang Prabang",
    },
    sketch: {
      caption: "laab tao hu and its basket of sticky rice",
      imageNote:
        "a plate of tofu laab bristling with herbs, a basket of sticky rice, cucumber and yardlong beans",
    },
    ingredients: {
      meat: {
        title: "The tofu",
        items: {
          tofu: { note: "firm", prep: "in 3 cm cubes" },
          "neutral-oil": { prep: "for frying" },
          water: { prep: "for the juice" },
        },
      },
      garlic: {
        title: "The garlic",
        note: "Cooked pale gold in the tofu’s oil, it flavors the juice that moistens the laab.",
      },
      herbs: { note: "At the last moment, over the cooled tofu: they mustn’t wilt." },
    },
    steps: {
      fry: {
        title: "The fried tofu",
        body: [
          "Drain the [[tofu|tofu]] and pat it very dry in a clean kitchen towel.",
          "Cut it into 3 cm cubes.",
          "Heat the [[neutral-oil|oil]] in the wok over medium-high heat.",
          "Fry the cubes in it in two batches, 4 to 5 min each, turning them, ((until golden all over)).",
          "Drain them on paper towels and let them cool; keep the oil in the wok.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      chop: {
        body: [
          "On the board, [[hand-chop|chop the tofu cubes with the cleaver]], every which way, ((until it is a coarse, airy mince with grains the size of a lentil — never a puree)).",
          "Put it in a bowl.",
        ],
      },
      juice: {
        title: "The pan juice",
        body: [
          "Leave only 2 tbsp of the tofu’s oil in the wok, over medium heat.",
          "{{garlic|Cook the [[garlic:garlic|garlic]] in it for 1 min, just pale gold.}}",
          "Pour in the [[meat:water|water]] and 1 tbsp of soy sauce.",
          "Let it simmer for 1 min, then take it off the heat.",
        ],
        cook: { timer: { label: "2 min" } },
      },
      season: {
        body: [
          "Add to the chopped tofu 2 tbsp of soy sauce{{lime|, the lime juice}}, the [[chili-flakes|chile flakes]]{{msg|, the MSG}}.",
          "Pour in the pan juice{{garlic| and its garlic}} a little at a time, ((until the tofu is moist, not swimming)).",
          "Add the khao khua and mix by hand: it soaks up the juices.",
          "Taste and adjust with a splash of soy sauce, ((until the laab is salty, tart and toasty)).",
          "[[birds-eye-chili|Keep the fresh chiles whole: everyone can bite into them on the side.]]",
        ],
      },
      herbs: {
        body: [
          "At the last moment, add the [[herbs:shallot|shallot]], the [[scallion|scallions]], the [[cilantro|cilantro]] and the mint.",
          "{{banana-flower|Add the drained banana blossom.}}",
          "Toss without crushing.",
        ],
      },
    },
    tip: "Dry the tofu well before frying it: it browns without spattering, and its crust stays crisp once chopped. Chop it coarse and airy, never to a puree: that grain is what makes it a laab.",
    equipment: {
      steamer: laabUtensils.steamer,
      krok: laabUtensils.krok,
      wok: laabUtensils.wok,
      cleaver: { name: "Cleaver", fallback: "Failing that, a large knife." },
    },
    changes: [
      "Firm tofu, fried until golden then chopped by hand, in place of the pork",
      "Light soy sauce in place of the padaek: no meat, no fish",
      "A juice of garlic cooked in the tofu’s oil, which keeps the laab moist",
      "No pork skin, no liver",
    ],
  },
  /* ===== Laab ngua — beef, raw by default, cooked at a click ==================== */
  "laab-ngua": {
    short: "with beef",
    lead: "The laab of Lao weddings: raw beef chopped by hand, like a tartare, lifted with padaek, lime and toasted sticky rice — or seared in the wok, for those who like it cooked.",
    place: {
      label: "Luang Namtha",
      note: "in northern Laos, on the Nam Tha: the recipes of Food from Northern Laos (2010) were gathered there from Lao cooks, among them this beef laab, raw or cooked",
    },
    story: {
      text: "In the Lao countryside, beef is the meat of great occasions, weddings above all: it is what gets chopped for the laab at New Year and at the baci. Laab used to be eaten raw, like a tartare; today it is more often cooked, but beef laab is still served both ways, and raw it becomes laab dip. Its hallmark is bitterness: beef bile and phia, the stomach’s contents, boiled, are mixed in to taste. In Isan, where bile goes into raw beef dishes, it is said that its bitterness drives off the smell of the meat, and that the more bitter, the better. In Luang Namtha, in northern Laos, it is the only laab that gets lime juice.",
      place: "Luang Namtha",
    },
    sketch: {
      caption: "beef laab and its basket of sticky rice",
      imageNote: "raw beef laab, herbs and whole chiles on the side, a basket of sticky rice",
    },
    postcard: {
      alt: "Luang Namtha seen from a rise in the morning light: a wide, tree-lined dirt street running between wooden houses and whitewashed ones, the gilded spire of a temple among the roofs, a few people walking and a cyclist far off; behind, the rice paddies of the valley where the Nam Tha winds, and wooded mountains",
      caption: "Luang Namtha, in the morning",
      printed: "LUANG NAMTHA — General view",
    },
    ingredients: {
      meat: {
        title: "The beef",
        note: "Raw by default, like laab dip; with the water, it is cooked in the wok.",
        items: {
          beef: { note: "tenderloin, very fresh, from a butcher", prep: "chopped by hand" },
          water: { prep: "to cook it" },
          "beef-tripe": {
            note: "already cooked: blanket or book tripe",
            prep: "in strips, as in Laos",
          },
          "beef-liver": { prep: "thinly sliced, blanched, as in Laos" },
        },
      },
      herbs: { note: "At the last moment: they mustn’t wilt." },
    },
    steps: {
      tripe: {
        title: "The tripe",
        body: [
          "Drop the [[beef-tripe|tripe]] into a saucepan of salted boiling water for 5 min.",
          "Drain it and let it cool.",
          "Cut it into thin strips.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      liver: {
        body: "Drop the [[beef-liver|liver]] into boiling water for 1 min, just long enough to firm up, then drain it.",
        cook: { timer: { label: "1 min" } },
      },
      chop: {
        body: [
          "Cut the [[beef|beef]] into strips.",
          "[[hand-chop|Chop it with the cleaver]], every which way, ((until it is a coarse, airy mince)).",
          "Keep it in the fridge until the last moment.",
        ],
      },
      cook: {
        body: [
          "Put the mince in the dry wok with the [[meat:water|water]] over medium heat.",
          "Stir for 4 to 5 min, breaking up the lumps with the spatula, ((until the meat has lost its red — no longer: it should stay tender)).",
          "Off the heat, let it cool for 5 min.",
        ],
        cook: { timer: { label: "5 min" } },
      },
      season: {
        body: [
          "Put the mince in a bowl and add [[padaek|the padaek]]{{lime|, the lime juice}}, the [[chili-flakes|chile flakes]]{{msg|, the MSG}}{{beef-tripe|, the strips of tripe}}{{beef-liver|, the liver}}, and mix.",
          "Add the khao khua: it soaks up the juices.",
          "Taste and adjust with a splash [[padaek|of padaek]]{{lime| or of lime juice}}, ((until the laab is salty, tart and smoky)).",
          "[[birds-eye-chili|Keep the fresh chiles whole: everyone can bite into them on the side.]]",
        ],
      },
      serve: {
        body: [
          "Serve the laab right away{{water|, warm or at room temperature}}.",
          "Set out alongside the sticky rice in its basket, the cabbage, the cucumber and [[yardlong-bean|the yardlong beans]]{{culantro|, and the [[culantro|culantro]] leaves}}.",
          "At the table, take a pinch of rice and roll it into a ball in the palm of the hand.",
          "Pinch up the laab with the ball; a cabbage leaf makes a spoon.",
        ],
      },
    },
    tip: "Raw, use tenderloin, very fresh, from a butcher; cooked, a sirloin steak will do, never a fatty cut. Ideally, chop it by hand at home: that’s what keeps the laab airy.",
    equipment: {
      ...laabUtensils,
      cleaver: {
        name: "Cleaver or large knife",
        fallback: "Failing that, have the butcher grind the beef coarse.",
      },
    },
    changes: [
      "Beef chopped by hand, in place of the pork",
      "Served raw, like a tartare — or cooked in the wok, one click on the water",
      "The tripe and liver one click away, left out at first",
    ],
  },
};
