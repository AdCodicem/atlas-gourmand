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
};
