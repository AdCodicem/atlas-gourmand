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

const dippingBowls = {
  name: "Little dishes, one per guest",
  fallback: "If you don’t have any, a saucer will do.",
};

export const recipePages: typeof fr = {
  /* ===== Phở bò — the mother ================================================ */
  "pho-bo": {
    short: "with beef",
    family: { name: "phở" },
    lead: "The soup that wakes Hanoi up — a clear broth simmered all night, beef seared by the scalding broth.",
    difficulty: "difficulty: you have to earn it, but it can be done!",
    place: { label: "Hanoi", note: "Bát Đàn Street, the broth has been steaming since 4 a.m." },
    story: {
      text: "I tasted this phở one misty morning on Bát Đàn Street. The owner had been serving since 4 a.m., the broth was steaming more than the sidewalk — and nobody spoke: we were listening to the soup. Her recipe has passed from mother to daughter for three generations.",
      place: "Hà Nội, March 2026",
    },
    sketch: {
      caption: "first bowl, before I’d even put my bag down",
      imageNote: "bowl of phở, chopsticks, herbs",
    },
    postcard: {
      alt: "The Turtle Tower on its grassy islet in the middle of Hoàn Kiếm Lake, wrapped in early-morning mist; its reflection in the still water, the trees and old buildings of the shore faded, a willow branch in the foreground",
      caption: "the mist of my first morning",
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
        body: "[[dry-toast|Dry-toast]] the halved onions and ginger until they blacken slightly. Add them to the water with the bones, [[star-anise|the star anise]], [[cinnamon-stick|the cinnamon]], and [[black-cardamom|the black cardamom]]. Three hours at a [[simmer|simmer]], never a boil.",
        cook: { timer: { label: "3 hr" }, tip: phoTip },
      },
      skim: {
        title: "Skimming",
        body: "[[skim|Skim]] regularly: a phở broth is judged by its clarity. Season [[fish-sauce|with the fish sauce]] only at the end of cooking.",
      },
      noodles: {
        title: "The noodles",
        body: "Thirty seconds in boiling water to [[blanch|blanch]] the bánh phở, no more, one portion at a time in the [[noodle-basket|vợt trụng]]. Drain and divide among the warm bowls.",
        cook: { timer: { label: "30 sec" } },
      },
      assembly: {
        title: "The assembly",
        body: "Slices of raw beef [[slice-against-grain|cut against the grain]], laid on the noodles — the scalding broth sears them. [[slice-thin|Thinly sliced]] [[scallion|scallions]], [[cilantro|cilantro]], lime{{garlic-vinegar|, a dash of [[garlic-vinegar|dấm tỏi]] if you have some}}, and serve right away.",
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
        fallback:
          "If you don’t have one, use your biggest Dutch oven and top it up with hot water as it cooks.",
      },
      "cast-iron-pan": {
        name: "Cast-iron skillet, to char the onions and ginger",
        fallback:
          "If you don’t have one, hold them right over the gas flame, or put them under the oven’s broiler.",
      },
      "fine-strainer": {
        name: "Fine-mesh strainer",
        fallback: "If you don’t have one, line an ordinary strainer with a clean kitchen towel.",
      },
      "noodle-basket": {
        name: "Vợt trụng, the noodle basket",
        fallback: "If you don’t have one, a small strainer with a handle will do.",
      },
      "dipping-bowls": dippingBowls,
    },
  },

  /* ===== Phở gà — near: the same bowl, another broth ======================== */
  "pho-ga": {
    short: "with chicken",
    lead: "The phở for mornings without beef — a free-range chicken, a clear broth where the ginger speaks louder.",
    difficulty: "difficulty: quicker than the bò, and just as good",
    place: { label: "Hanoi", note: "Lý Quốc Sư Street, the pot smells of ginger" },
    story: {
      text: "On Lý Quốc Sư Street, the same dawn as on Bát Đàn Street, another pot: this one smells of ginger. You come here on the days the market ran out of beef, and you come back for the finely shredded makrut lime leaves that fall onto the bowl at the last moment.",
      place: "Hà Nội, March 2026",
    },
    sketch: {
      caption: "two streets away, the phở gà",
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
        body: "[[dry-toast|Dry-toast]] the halved onions and ginger. Put the whole chicken and the carcasses in the cold water, and add the onions and ginger with [[star-anise|the star anise]] and [[cinnamon-stick|the cinnamon]]. An hour and a half at a [[simmer|simmer]]: the chicken must stay whole.",
        cook: { timer: { label: "1 hr 30 min" }, tip: chickenTip },
      },
      chicken: {
        title: "The chicken",
        body: "Take the chicken out, let it cool a little, then shred the meat by hand. The skin and bones go back into the pot: they haven’t finished their work.",
      },
      assembly: {
        body: "The shredded chicken on the noodles, the [[slice-thin|thinly sliced]] [[scallion|scallions]], the [[cilantro|cilantro]], the makrut lime leaves, the lime{{garlic-vinegar|, a dash of [[garlic-vinegar|dấm tỏi]] if you have some}}, and serve right away.",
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
    place: { label: "Huế", note: "Từ Hiếu Pagoda, the monks’ broth" },
    story: {
      text: "At Từ Hiếu Pagoda, I was served a phở without an ounce of meat, and I looked for the beef for three spoonfuls before I understood that the mushroom was doing all the work. The nun who kept the pot gave me her secret, laughing: an apple, cut in half, that sweetens the broth without anyone guessing it’s there.",
      place: "Huế, April 2026",
    },
    sketch: {
      caption: "with the monks, soup is eaten in silence",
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
        body: "[[dry-toast|Dry-toast]] the onions and ginger. Put them in the cold water with the daikon, the carrots, the shiitake and their soaking water, the apple, [[star-anise|the star anise]], and [[cinnamon-stick|the cinnamon]]. One hour at a [[simmer|simmer]], no more.",
        cook: { timer: { label: "1 hr" }, tip: vegetableTip },
      },
      skim: {
        body: "[[skim|Skim]] for the first few minutes, then strain. Season with the soy sauce at the end of cooking, taste, and add more if it needs it.",
      },
      tofu: {
        title: "The tofu",
        body: "Pat the tofu dry, cut it into half-centimeter slices, and brown it in a skillet with a drizzle of oil, two minutes per side.",
      },
      assembly: {
        body: "The golden tofu on the noodles, the [[slice-thin|thinly sliced]] [[scallion|scallions]], the [[cilantro|cilantro]], the lime{{garlic-vinegar|, a dash of [[garlic-vinegar|dấm tỏi]] if you have some}}, and the scalding broth over the top.",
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
    difficulty: "difficulty: rolled at the table, while you chat",
    place: { label: "Ngũ Xã", note: "Ngũ Xã island, on Trúc Bạch Lake" },
    story: {
      text: "On Ngũ Xã island, the cooks once ran out of broth and rolled the noodle around the beef. That’s how the story goes, anyway. That evening, on the shore of Trúc Bạch Lake, the four of us rolled about forty of them, and nobody missed the soup.",
      place: "Hà Nội, March 2026",
    },
    sketch: { caption: "the rolls of Ngũ Xã", imageNote: "phở cuốn rolls, dipping sauce" },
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
              "birds-eye-chili": { label: "Hotter", comment: "enough to make you cry" },
            },
          },
        },
      },
    },
    steps: {
      sauce: {
        title: "The sauce",
        body: "Dissolve the sugar in the lukewarm water, then add [[dipping-sauce:fish-sauce|the fish sauce]], the lime juice, and the crushed garlic{{birds-eye-chili|, then the chile}}. Taste: not too salty, not too sweet.",
      },
      beef: {
        title: "The beef",
        body: "Mix the beef with the minced garlic and [[rolls:fish-sauce|the fish sauce]], let it marinate for ten minutes, then sear it over high heat in the oil, barely two minutes: it should stay pink.",
        cook: { timer: { label: "10 min" } },
      },
      roll: {
        title: "The rolls",
        body: "Unfold a noodle sheet, lay on a lettuce leaf, a few sprigs of herbs, and a spoonful of beef, then roll it up tight, without folding in the sides.",
      },
      serve: {
        title: "At the table",
        body: "Lay the rolls side by side, the sauce in little dishes: everyone dips their own, and goes back for more.",
      },
    },
    tip: "The sheets tear when they’re cold: steam them for ten seconds before rolling.",
    equipment: {
      wok: {
        name: "Skillet or wok",
        fallback: "If you don’t have one, the biggest skillet in the kitchen.",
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
    lead: "A salad you pound more than you toss: green papaya, chile, lime, palm sugar, and fish sauce, in a clay mortar.",
    difficulty: "difficulty: easy, if you have a mortar",
    place: {
      label: "Khon Kaen",
      note: "in the evening, at the night market, the som tam stalls line up, each with its mortar",
    },
    story: {
      text: "At the Khon Kaen night market, the vendor didn’t ask whether I wanted chiles, but how many: she held up fingers, one, two, five. I said two; she put in four. “Tam thai or tam lao?” — the Bangkok version, sweet, with peanuts, or the local one, with fermented fish. I took the first, to be safe; the pestle was already hitting the krok, pok pok, in time with the line.",
      place: "Khon Kaen, November 2024",
    },
    sketch: {
      caption: "tam thai, two chiles asked for, four served",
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
        body: "[[green-papaya|Peel and seed the green papaya]], then cut it into a coarse [[julienne|julienne]], long sticks barely 2 mm thick. Keep it in cold water — it only gets crisper — and drain it when you’re ready to pound.",
      },
      base: {
        title: "Garlic and chile",
        body: "In the [[krok|krok]], [[pound|pound]] the garlic and [[birds-eye-chili|the chile]] to a coarse paste.",
      },
      crunch: {
        title: "Sugar and crunch",
        body: "Add [[palm-sugar|the palm sugar]]{{dried-shrimp|, the dried shrimp}}{{peanut|, the peanuts}} and pound a few more times: the sugar melts, the rest barely breaks.",
      },
      bruise: {
        title: "Bruising",
        body: "Add [[yardlong-bean|the beans]] and the tomato and crush them just enough to release their juice.",
      },
      dressing: {
        title: "The dressing",
        body: "Squeeze the lime over the mortar, drop the rinds in, pour in [[fish-sauce|the fish sauce]]. Taste from the tip of the spoon: sour, salty, sweet, hot — none should take over.",
      },
      toss: {
        title: "Papaya under the pestle",
        body: "Add [[green-papaya|the papaya]]. Pound with one hand, turn with the spoon in the other, barely a minute: everything should soak it up without going soft. Serve right away, the juice pooled on the plate.",
        cook: { timer: { label: "1 min" } },
      },
    },
    tip: "You don’t grind the papaya, you bruise it. The pestle strikes, the spoon turns, in the same rhythm — that sound, “pok pok,” is what gave the salad its nickname.",
    equipment: {
      krok: {
        name: "Krok, the clay mortar and its pestle",
        fallback: "If you don’t have one, a sturdy bowl and a rolling pin.",
      },
      shredder: {
        name: "Paring knife or julienne peeler",
        fallback: "If you don’t have one, the coarse side of a box grater, in long strokes.",
      },
      spoon: {
        name: "A large spoon, for turning",
        fallback: "If you don’t have one, a spatula will do.",
      },
    },
  },
  /* ===== Pão de queijo ====================================================== */
  "pao-de-queijo": {
    short: "little cheese breads",
    family: { name: "pão de queijo" },
    lead: "Little cheese breads, crisp outside and chewy within: cassava starch scalded with boiling milk, without a gram of wheat flour.",
    difficulty: "difficulty: easy, if you don’t mind sticky hands",
    place: {
      label: "Mercado Central, Belo Horizonte",
      note: "the covered market downtown: aisles of Minas cheeses, cachaças, and doce de leite, and counters where you drink your coffee standing up",
    },
    story: {
      text: "At Belo Horizonte’s Mercado Central, the cheese stalls open before the others. At seven, a vendor cut me a wedge of meia-cura from the Serra da Canastra, then nodded at the counter across the aisle, where pães de queijo come out of the oven with a cafezinho. The crust cracks, the middle stretches: it’s the polvilho azedo, she told me, the starch they leave to sour, then dry in the sun. About her mother’s recipe, she wouldn’t say another word.",
      place: "Belo Horizonte, July 2025",
    },
    sketch: {
      caption: "pães de queijo, at the Mercado Central",
      imageNote: "basket of golden cheese breads, cafezinho",
    },
    postcard: {
      alt: "An aisle of a concrete covered market under a long arched metal roof, lit by high windows: on either side, shops with their roll-up shutters half raised, round cheeses stacked on the counters and shelves, hanging sausages, bottles and jars; farther on, vendors sweep and set out their stalls on the hexagonal tile floor",
      caption: "the cheese shops open first",
      printed: "BELO HORIZONTE — The Mercado Central",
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
        body: "Mix [[tapioca-starch|the tapioca starch]] and the salt in a large bowl. Bring the milk, water, and oil to a boil, then [[scald-starch|pour them over the starch all at once]]. Stir hard with a wooden spoon until all the starch is wet: the dough is lumpy, translucent in places.",
      },
      cheese: {
        title: "The cheese",
        body: "Let the dough cool for about 10 minutes: hot, it would cook the eggs and melt the cheese. Add [[comte|the Comté]] and the grated Parmesan, and mix well.",
        cook: { timer: { label: "10 min" } },
      },
      eggs: {
        title: "The eggs, one at a time",
        body: "Add the eggs one at a time, kneading by hand after each: it’s easier than with a spoon, and easier still in a stand mixer, paddle on low. The dough is sticky — that’s normal. If it cracks instead of sticking, add one more egg.",
      },
      shape: {
        title: "The balls",
        body: "Preheat the oven to [[oven:180]]. If the dough is too sticky to roll, chill it for half an hour. With oiled hands, roll balls the size of a walnut and set them on a sheet lined with parchment, 2 cm apart: they puff.",
      },
      bake: {
        title: "Into the oven",
        body: "Bake for 15 to 20 minutes: the pães de queijo should be round and barely golden. Eat them within 5 minutes, without burning your tongue.",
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
        fallback: "If you don’t have one, cheese already grated, as dry as you can find.",
      },
      "baking-sheet": {
        name: "A baking sheet",
        fallback: "If you don’t have one, the oven’s drip pan, lined with parchment.",
      },
    },
  },
  /* ===== Pão de queijo recheado ============================================= */
  "pao-de-queijo-recheado": {
    short: "filled",
    lead: "The bakery pão de queijo, the size of a golf ball, with a heart of fresh cheese that runs at the first bite.",
    difficulty: "difficulty: a little patience to seal each ball properly",
    place: {
      label: "Savassi, Belo Horizonte",
      note: "the bakery neighborhood, half an hour’s walk from the Mercado Central",
    },
    story: {
      text: "In Savassi, the corner padaria brings out its pães de queijo recheados at ten, for the office break. The baker pipes in the requeijão with a move that never misses, then pinches the dough shut between two fingers. In Paris, with no requeijão, I used a chive cream cheese: it’s not the same thing, but the heart runs just the same.",
      place: "Belo Horizonte, July 2025",
    },
    sketch: {
      caption: "the runny heart, in Savassi",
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
        body: "Mix [[cream-cheese|the cream cheese]] {{chives|with the snipped chives}}, then put it in the freezer for 30 minutes: cold and firm, it slips into the dough without spreading and doesn’t leak in the oven.",
        cook: { timer: { label: "30 min" } },
      },
      shape: {
        title: "The filled balls",
        body: "Preheat the oven to [[oven:180]]. If the dough is too sticky, chill it for half an hour. With oiled hands, take a piece of dough the size of a golf ball and flatten it into a little cup in your palm. Set a teaspoon of well-chilled filling in the middle, pinch the dough shut all around, leaving no gap, then roll the ball to smooth it. Set them on a sheet lined with parchment, 3 cm apart.",
      },
      bake: {
        body: "Bake for about 25 minutes, until nicely golden. Let them rest for 5 minutes before you bite in: the filling is scalding hot.",
        cook: { timer: { label: "25 min" } },
      },
    },
    changes: [
      "A heart of chive cream cheese, tucked into each ball",
      "Balls the size of a golf ball instead of a walnut",
      "25 minutes in the oven instead of 15 to 20",
    ],
  },
};
