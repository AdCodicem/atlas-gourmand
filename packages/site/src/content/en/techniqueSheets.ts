import type { TechniqueFamily } from "../encyclopedia/techniques";
import type { techniqueSheets as fr } from "../fr/techniqueSheets";
import type { TechniqueSheetText } from "../techniqueSheetTexts";

/** The gesture sheets in English — every family and every sheet the French journal has, no more, no less. */
export const techniqueSheets: {
  families: Record<TechniqueFamily, string>;
  sheets: Record<keyof (typeof fr)["sheets"], TechniqueSheetText>;
} = {
  families: {
    cut: "Cutting",
    cook: "Cooking",
    bind: "Binding and emulsifying",
    pound: "Pounding and grinding",
    keep: "Fermenting and preserving",
  },
  sheets: {
    /* ----- cut ----- */
    julienne: {
      name: "Julienne",
      sub: "1–2 mm × 4–5 cm",
      lede: "Sticks as thin as matches, all the same size: they cook together and crunch alike.",
      peek: { tool: "a paring knife, a mandoline", measure: "1–2 mm square, 5 cm long" },
      names: [
        { where: "China", gloss: "cutting into threads" },
        { where: "Japan", gloss: "the thousand cut" },
        { where: "Vietnam", gloss: "slicing into threads" },
      ],
      steps: [
        "Cut the vegetable into 5 cm lengths, then take a thin slice off one side so it sits flat.",
        "Cut slabs 1 to 2 mm thick, with a knife or a mandoline.",
        "Stack three or four slabs and cut them into sticks of the same width.",
      ],
      trap: "Slabs of uneven thickness make uneven sticks: the thin ones are cooked before the thick ones. Get the thickness right on the slab, not on the stick.",
      tools: [
        {
          name: "Paring knife or slicer",
          note: "well sharpened: a dull blade crushes the carrot instead of slicing it",
        },
        { name: "Mandoline", note: "for the slabs, with the hand guard" },
      ],
      record: {
        measure: "1–2 mm × 4–5 cm",
        tool: "paring knife, mandoline",
        learned: "Hội An, at Bà Lan’s, 2024",
      },
      note: {
        title: "No board",
        text: "In Hội An, Bà Lan cut the papaya in her hand: she scored the flesh with quick, close strokes, then shaved it off. I have never dared to copy her.",
        signature: "Hội An, 2024",
      },
      which: "with a julienne",
      recipes: {
        "som-tam": { role: "The green papaya, in a coarse julienne, before the pestle." },
        "bun-cha": { role: "The green papaya and the carrot of the pickles, in thin strips." },
      },
    },
    brunoise: {
      name: "Brunoise",
      sub: "1–2 mm dice",
      lede: "A julienne cut again crosswise: tiny dice that melt into a sauce or a stuffing without ever showing.",
      peek: { tool: "a well-sharpened paring knife", measure: "1–2 mm dice" },
      names: [
        { where: "Japan", gloss: "the crumb cut" },
        { where: "Spain", gloss: "finely chopped" },
      ],
      steps: [
        "First cut a [[julienne|julienne]] 1 to 2 mm thick.",
        "Gather the sticks into a tight bundle, neatly lined up.",
        "Cut across them every 1 to 2 mm: each cut gives a row of tiny dice.",
      ],
      trap: "Chopping every which way to go faster: crushed dice weep their water and no longer look alike. A brunoise is cut, not chopped.",
      tools: [{ name: "Paring knife or slicer", note: "the tip guides, the heel slices" }],
      record: {
        measure: "1–2 mm dice",
        tool: "paring knife",
        learned: "Lyon, an evening class, 2019",
      },
      which: "with a brunoise",
    },
    macedoine: {
      name: "Macédoine",
      sub: "4–5 mm dice",
      lede: "Dice the size of a small pea: big enough to keep their shape as they cook, small enough for several to fit on a spoon.",
      peek: { tool: "a paring or chef’s knife", measure: "4–5 mm dice" },
      names: [
        { where: "Japan", gloss: "the playing-dice cut" },
        { where: "China", gloss: "cutting into dice" },
      ],
      steps: [
        "Cut the vegetable into slices 4 to 5 mm thick.",
        "Cut each slice into sticks of the same width.",
        "Cut the sticks crosswise: even dice, all the same size.",
      ],
      trap: "Keeping the trimmings with the dice: rounded pieces cook at their own pace. Set them aside for a stock.",
      tools: [{ name: "Chef’s or paring knife" }],
      record: {
        measure: "4–5 mm dice",
        tool: "chef’s knife",
        learned: "Lyon, an evening class, 2019",
      },
      which: "with a macédoine",
    },
    mirepoix: {
      name: "Mirepoix",
      sub: "1–1.5 cm dice",
      lede: "Onion, carrot and celery in large dice: the aromatic base of a stock or a braise, gone from sight by the end.",
      peek: { tool: "a chef’s knife", measure: "1–1.5 cm dice, no need to be neat" },
      names: [
        { where: "Italy", gloss: "the same trio, softened in oil" },
        { where: "Louisiana", gloss: "onion, celery and bell pepper" },
      ],
      steps: [
        "Peel the onion and the carrot, string the celery.",
        "Cut them into 1 to 1.5 cm dice: the longer the cooking, the bigger the dice can be.",
        "Sweat them without browning if the stock is to stay light, brown them if it is to be dark.",
      ],
      trap: "Cutting too fine for a long cooking: the dice fall apart and cloud the stock.",
      tools: [{ name: "Chef’s knife", note: "a large blade whose tip never leaves the board" }],
      record: {
        measure: "1–1.5 cm dice",
        tool: "chef’s knife",
        learned: "Lyon, an evening class, 2019",
      },
      which: "with a mirepoix",
    },
    paysanne: {
      name: "Paysanne",
      sub: "1 cm squares, 1–2 mm thick",
      lede: "Thin squares one centimeter across: the cut for vegetable soups, quick to cook and eaten with a spoon.",
      peek: { tool: "a paring knife", measure: "1 cm across, 1–2 mm thick" },
      names: [
        { where: "Japan", gloss: "the ginkgo-leaf cut" },
        { where: "Japan", gloss: "the strip cut" },
      ],
      steps: [
        "Cut the vegetable into sticks 1 cm thick.",
        "Cut each stick into thin squares 1 to 2 mm thick.",
        "For a round vegetable, quarter it lengthwise, then slice: thin quarters.",
      ],
      trap: "Squares that are too thick: the soup takes longer to cook and the tender vegetables collapse before the others.",
      tools: [{ name: "Paring knife" }],
      record: {
        measure: "1 cm × 1–2 mm",
        tool: "paring knife",
        learned: "Lyon, an evening class, 2019",
      },
      which: "with a paysanne",
    },
    "roll-cut": {
      name: "Roll cut",
      sub: "gǔn dāo kuài, rangiri",
      lede: "A bevel, a quarter turn, a bevel: irregular pieces with many faces, which cook fast and take up the sauce.",
      peek: {
        tool: "a chef’s knife or a Chinese cleaver",
        measure: "2–3 cm pieces, 45° bevel",
      },
      names: [
        { where: "China", gloss: "pieces from the rolling knife" },
        { where: "Japan", gloss: "the random cut" },
      ],
      steps: [
        "Lay the vegetable across the board and cut its end on the bias, the blade at 45°.",
        "Roll it a quarter turn toward you, without changing the angle of the blade.",
        "Cut again 2 to 3 cm farther along: each piece has two slanted faces that cross.",
        "Carry on to the end, always by the same quarter turn.",
      ],
      trap: "Changing the angle along the way: the pieces no longer have the same size, nor the same cooking time.",
      tools: [
        {
          name: "Chef’s knife or Chinese cleaver",
          note: "the cleaver is just wide enough to scoop up the pieces",
        },
      ],
      record: {
        measure: "2–3 cm, 45° bevel",
        tool: "Chinese cleaver",
        learned: "Chengdu, a night market, 2023",
      },
      note: {
        title: "The cleaver",
        text: "In Chengdu, the cook cut carrots without looking, rolling the vegetable under his palm. The cleaver did it all: cutting, crushing the garlic, scooping up.",
        signature: "Chengdu, 2023",
      },
      which: "with a roll cut",
    },
    mince: {
      name: "Mincing",
      sub: "onion, shallot, herbs",
      lede: "Cutting an onion or a shallot into tiny dice without crushing it, or herbs into fine ribbons without bruising them.",
      peek: { tool: "a well-sharpened paring knife", measure: "2–3 mm dice" },
      sketch: {
        alt: "Sketch: half a shallot scored like a comb, the blade slicing across",
      },
      names: [
        { where: "Japan", gloss: "the crumb cut" },
        { where: "Spain", gloss: "to chop" },
      ],
      steps: [
        "Cut the shallot in half from tip to root, lay it flat and keep the root: it holds the layers together.",
        "Score it lengthwise every 2 to 3 mm, without cutting through the root.",
        "Make two or three horizontal cuts, your hand flat on top.",
        "Slice across: the tiny dice fall away on their own.",
        "For herbs, roll the leaves into a cigar and slice finely.",
      ],
      trap: "A dull blade: it crushes instead of slicing, the shallot weeps its juice and turns acrid.",
      tools: [{ name: "Paring knife", note: "freshly sharpened: the whole gesture depends on it" }],
      record: {
        measure: "2–3 mm dice",
        tool: "paring knife",
        learned: "Lyon, an evening class, 2019",
      },
      which: "where you mince",
      recipes: {
        "larb-kai": { role: "The mint and the cilantro, minced at the last moment." },
        moussaka: { role: "The onion of the meat sauce, in tiny dice." },
      },
    },
    "slice-thin": {
      name: "Slicing thin",
      sub: "in thin, even slices",
      lede: "Thin slices, all the same thickness: the most common cut, and the least forgiving.",
      peek: { tool: "a paring knife, a mandoline", measure: "2–3 mm slices" },
      sketch: {
        alt: "Quick pen sketch with a watercolor wash: on a board, the left hand curled into a claw holds scallions while the right slices them, the blade against the knuckles; green rings fall in front, a whole scallion waits at the top. Handwritten notes: claw grip; 2 to 3 mm. Hà Nội, 2026.",
      },
      names: [
        { where: "Japan", gloss: "the thin cut" },
        { where: "Vietnam", gloss: "slicing into thin strips" },
        { where: "China", gloss: "cutting into slices" },
      ],
      steps: [
        "Lay the vegetable flat; if it rolls, take off a thin slice to give it a base.",
        "Curl your fingertips into a claw: the blade slides against your knuckles, never against your nails.",
        "Move your hand along 2 to 3 mm with each cut, in a steady rhythm.",
      ],
      trap: "Watching the knife rather than the hand that guides it: the hand is what makes the thickness.",
      tools: [
        { name: "Paring knife or slicer" },
        { name: "Mandoline", note: "for very thin slices, all alike" },
      ],
      record: {
        measure: "2–3 mm",
        tool: "paring knife",
        learned: "Hanoi, Bát Đàn Street, 2026",
      },
      which: "where you slice thin",
      recipes: {
        "pho-bo": { role: "The scallions, sliced on the bias, over the broth." },
        ceviche: { role: "The red onion, in very thin slivers." },
        "larb-kai": { role: "The shallots, thinly sliced." },
      },
    },
    "slice-against-grain": {
      name: "Slicing against the grain",
      sub: "the raw beef of the bò tái",
      lede: "Cutting meat across its fibers: slices that melt in the mouth instead of fighting back.",
      peek: {
        tool: "a well-sharpened chef’s knife",
        measure: "1–2 mm, the blade across the fibers",
      },
      sketch: {
        alt: "Sketch: a piece of beef, the fibers drawn as lines, the blade laid across them",
      },
      names: [
        { where: "Vietnam", gloss: "slicing across the fiber" },
        { where: "Spain", gloss: "against the fiber" },
      ],
      steps: [
        "Find the direction of the fibers: fine lines running parallel across the surface of the meat.",
        "For raw beef, put the piece in the freezer for twenty minutes: it firms up and slices thinner.",
        "Set the blade perpendicular to the fibers and slice in a single stroke, without sawing, 1 or 2 mm thick.",
      ],
      trap: "Slicing along the fibers: every slice keeps whole strands, and even the hottest broth won’t change that.",
      tools: [
        {
          name: "Chef’s knife or slicing knife",
          note: "long and sharp, to cut in one stroke",
        },
      ],
      record: {
        measure: "1–2 mm",
        tool: "slicing knife",
        learned: "Hanoi, Bát Đàn Street, 2026",
      },
      which: "where you slice against the grain",
      recipes: {
        "pho-bo": {
          role: "The raw beef shank of the bò tái, seared by the broth in the bowl.",
        },
      },
    },

    /* ----- cook ----- */
    "dry-toast": {
      name: "Dry-toasting",
      sub: "spices, onion, ginger",
      lede: "In a pan with no fat, until it smells wonderful or blackens in places: toasting gives dishes their depth.",
      peek: {
        tool: "a heavy pan, no fat",
        measure: "until fragrant, charred in places",
      },
      sketch: {
        alt: "Sketch: a cast-iron pan, the onion and the ginger cut in half, cut side down",
      },
      names: [
        { where: "Mexico", gloss: "to toast until blackened, on the comal" },
        { where: "Vietnam", gloss: "to dry-roast" },
        { where: "Thailand, Laos", gloss: "to dry-roast, hence khao khua" },
      ],
      steps: [
        "Heat the pan empty, over medium heat, without oil.",
        "For spices, tip them in and stir constantly: one to two minutes, until fragrant.",
        "For the phở’s onion and ginger, lay them cut in half, cut side down, and let them blacken without touching them.",
        "Take them out of the pan at once: it keeps on cooking.",
      ],
      trap: "Wandering off to do something else: between toasted and burnt, there are thirty seconds. A burnt spice makes the whole dish bitter.",
      tools: [
        {
          name: "Cast-iron pan",
          note: "heavy, it spreads the heat; failing that, a gas flame for the onion",
        },
      ],
      record: {
        measure: "1–2 min for a spice",
        tool: "cast-iron pan",
        learned: "Puebla, a comal at the market, 2025",
      },
      note: {
        title: "The comal",
        text: "In Puebla, the dried chiles go on the comal just long enough to blister, turned with the fingertips. One second too long and the whole pot is bitter, I was told with a laugh.",
        signature: "Puebla, 2025",
      },
      which: "where you dry-toast",
      recipes: {
        "pho-bo": { role: "The onion and the ginger, charred before going into the broth." },
        "larb-kai": { role: "The sticky rice, dry-toasted then pounded: the khao khua." },
        "mole-poblano": {
          role: "The dried chiles and the seeds, toasted before being ground.",
        },
      },
    },
    simmer: {
      name: "Simmering",
      sub: "small bubbles, never a boil",
      lede: "A few bubbles rising without jostling: the meat cooks without toughening and the broth stays clear.",
      peek: { tool: "a heavy-bottomed pot", measure: "85–95 °C, a few bubbles on the surface" },
      sketch: { alt: "Sketch: a pot seen from the side, a few bubbles rising from the bottom" },
      names: [
        { where: "Vietnam", gloss: "to simmer for a long time, bones above all" },
        { where: "Japan", gloss: "the gentlest flame" },
      ],
      steps: [
        "Bring the liquid to a boil, then turn the heat down at once.",
        "Find the setting where a few bubbles rise, one by one, without the surface moving.",
        "Half-cover it if need be, and check now and then: the heat drifts.",
      ],
      trap: "Letting it boil: the meat shrinks and toughens, the fat mixes into the liquid and the broth turns cloudy.",
      tools: [{ name: "Heavy-bottomed pot", note: "it holds an even heat for hours" }],
      record: {
        measure: "85–95 °C",
        tool: "heavy-bottomed pot",
        learned: "Hanoi, Bát Đàn Street, 2026",
      },
      which: "that simmer",
      recipes: {
        "pho-bo": { role: "Three hours of simmering for the broth, never a boil." },
        "mrouzia-tagine": {
          role: "The lamb, over a very low heat, until it falls apart at the touch of a fork.",
        },
        "mole-poblano": { role: "The turkey, gently simmered in the sauce." },
      },
    },
    skim: {
      name: "Skimming",
      sub: "the gray foam on a broth",
      lede: "Removing the gray foam that rises from a broth. It is what would cloud it.",
      peek: {
        tool: "a skimmer and a bowl of cold water",
        measure: "the first 20 minutes, then now and then",
      },
      sketch: { alt: "Sketch: a skimmer drawn flat just under the surface of the broth" },
      names: [
        { where: "Vietnam", gloss: "to remove the foam" },
        { where: "Japan", gloss: "removing the bitterness" },
      ],
      steps: [
        "Bring it gently to a simmer: the foam forms better when the water heats up without boiling all at once.",
        "Pass the skimmer flat just under the surface, from the edge toward the center, without stirring the bottom.",
        "Dip the skimmer in the bowl of cold water between passes.",
        "Keep going as long as any rises. After that, a pass now and then is enough.",
      ],
      trap: "Letting it boil: the foam breaks up into particles that stay suspended, and no pass will catch them.",
      tools: [
        { name: "Skimmer", note: "or a ladle, held almost flat" },
        { name: "A bowl of cold water", note: "to rinse the skimmer" },
      ],
      record: {
        measure: "the first 20 minutes",
        tool: "skimmer, bowl of cold water",
        learned: "Hanoi, Bát Đàn Street, 2026",
      },
      note: {
        title: "Bát Đàn Street",
        text: "The cook skimmed without looking, chatting with a customer. The broth was as clear as tea.",
        signature: "Hanoi, 2026",
      },
      which: "where you skim",
      recipes: { "pho-bo": { role: "A phở broth is judged by its clarity." } },
    },
    blanch: {
      name: "Blanching",
      sub: "trụng for noodles, 30 seconds",
      lede: "A quick dip in boiling water, then drain: the noodle warms through without cooking any further, the vegetable keeps its color.",
      peek: {
        tool: "a noodle basket, a pan of boiling water",
        measure: "10–30 seconds for fresh noodles",
      },
      sketch: {
        alt: "Sketch: a long-handled basket plunged into a pan of boiling water",
      },
      names: [
        { where: "Vietnam", gloss: "to pass through boiling water" },
        { where: "China", gloss: "to blanch" },
        {
          where: "Japan",
          gloss: "frosting: blanching a meat until it turns pale",
        },
      ],
      steps: [
        "Bring a large pot of water to a rolling boil: it mustn’t drop off the boil when the food goes in.",
        "Plunge one portion at a time in the [[noodle-basket|basket]], 10 to 30 seconds for fresh noodles.",
        "Shake, drain, and serve at once. For a vegetable, then plunge it into ice water to set its color.",
      ],
      trap: "Plunging everything in at once: the water stops boiling, the noodles stick and cook instead of warming through.",
      tools: [
        {
          name: "Vợt trụng, the noodle basket",
          note: "one portion at a time, lifted out in one move",
        },
        { name: "Large pot" },
      ],
      record: {
        measure: "10–30 s",
        tool: "vợt trụng",
        learned: "Hanoi, Bát Đàn Street, 2026",
      },
      which: "where you blanch",
      recipes: { "pho-bo": { role: "The bánh phở, thirty seconds, one portion at a time." } },
    },
    "cure-citrus": {
      name: "“Cooking” in citrus",
      sub: "the raw fish of ceviche",
      lede: "The acid of lime firms up the fish’s flesh and turns it opaque, as heat would, without any fire.",
      peek: {
        tool: "a glass or stainless steel bowl, a citrus press",
        measure: "2–5 minutes for a Lima-style ceviche",
      },
      sketch: {
        alt: "Sketch: cubes of white fish in a bowl, lime juice poured over them",
      },
      names: [
        {
          where: "Philippines",
          gloss: "raw fish in vinegar or citrus",
        },
        { where: "Tahiti", gloss: "raw fish" },
      ],
      steps: [
        "Cut a very fresh white fish into 2 cm cubes and salt it.",
        "Squeeze the limes at the last moment, without forcing: the end of the squeeze brings out the bitterness of the peel.",
        "Pour the juice over the fish, stir, and count 2 to 5 minutes: the outside turns white, the center stays pearly.",
        "Serve at once.",
      ],
      trap: "Leaving it to marinate for an hour: the fish turns firm and mealy. A Lima ceviche is eaten almost on the spot.",
      tools: [
        { name: "Glass or stainless steel bowl", note: "never aluminum, which the acid attacks" },
        { name: "Hand citrus press" },
      ],
      record: {
        measure: "2–5 min",
        tool: "glass bowl",
        learned: "Lima, Surquillo market, 2025",
      },
      note: {
        title: "À la minute",
        text: "At Surquillo, the cevichera squeezed her limes in front of me, four twists of the wrist per half, not one more. The fish didn’t wait two minutes in the juice.",
        signature: "Lima, 2025",
      },
      which: "“cooked” in citrus",
      recipes: {
        ceviche: { role: "The raw fish, seared by the lime and the leche de tigre." },
      },
    },

    /* ----- bind ----- */
    emulsify: {
      name: "Emulsifying",
      sub: "oil into yolk, drop by drop",
      lede: "Dispersing a fat through a liquid in droplets so fine they no longer separate: a mayonnaise, a toum.",
      peek: {
        tool: "a whisk and a steady bowl",
        measure: "oil drop by drop, then in a thin stream",
      },
      sketch: {
        alt: "Sketch: a bowl wedged on a rolled-up dish towel, the whisk, the stream of oil",
      },
      names: [
        { where: "Catalonia", gloss: "garlic and oil" },
        { where: "Lebanon", gloss: "garlic whipped with oil, no egg" },
      ],
      steps: [
        "Take the ingredients out ahead of time: a yolk and an oil at the same temperature come together better.",
        "Wedge the bowl on a rolled-up dish towel and whisk the yolk with the mustard.",
        "Pour in the oil drop by drop, whisking constantly, until it thickens.",
        "Only then switch to a thin stream.",
      ],
      trap: "Pouring too fast at the start: the oil has nowhere to go and the emulsion breaks. To rescue it, start again from a fresh yolk and pour the broken sauce into it, drop by drop.",
      tools: [
        { name: "Whisk" },
        {
          name: "Round-bottomed bowl",
          note: "wedged on a rolled-up dish towel, to keep both hands free",
        },
      ],
      record: {
        measure: "drop by drop, then in a stream",
        tool: "whisk",
        learned: "Beirut, a snack bar in Hamra, 2024",
      },
      note: {
        title: "No egg",
        text: "In Hamra, the toum was whipped in a blender, garlic alone, the oil in a thin stream and a dash of lemon now and then. White and firm as whipped cream.",
        signature: "Beirut, 2024",
      },
      which: "with an emulsion",
    },
    "scald-starch": {
      name: "Scalding starch",
      sub: "a starch, with boiling liquid",
      lede: "Pouring boiling liquid over a starch to half-cook it. Its grains swell and turn sticky: they hold together a dough that has no gluten.",
      peek: {
        tool: "a saucepan and a wooden spoon",
        measure: "the liquid at a rolling boil, poured all at once",
      },
      sketch: {
        alt: "Quick pen sketch with a watercolor wash, in two steps: 1, a hand pours the steaming milk from a small saucepan onto the starch in a bowl; 2, a wooden spoon stirs the lumpy dough round. Handwritten note: all at once, never in a thin stream. Belo Horizonte.",
      },
      names: [
        { where: "Brazil", gloss: "scalding the polvilho" },
        { where: "Japan", gloss: "the scalded flour of milk bread" },
        { where: "China", gloss: "the boiling-water dough for dumplings" },
      ],
      steps: [
        "Put the starch and the salt in a large bowl: you need room to stir fast.",
        "Bring the liquid and the fat to a rolling boil, not just a simmer: it’s the heat that makes the grains swell.",
        "Pour it over the starch all at once, never in a thin stream.",
        "Stir right away, hard, with the wooden spoon, until there’s no dry powder left. The dough is lumpy, sticky, translucent in places.",
        "Let it cool before adding the eggs: hot, it would cook them.",
      ],
      trap: "Rescuing a dough that’s too soft with raw starch. It hasn’t been scalded, it takes up the liquid badly and dries everything out. Let the dough cool instead: it firms up as it does.",
      tools: [
        { name: "A saucepan", note: "to bring the liquid to a rolling boil" },
        { name: "A wooden spoon", note: "or a mixer, dough hooks, on low speed" },
      ],
      record: {
        measure: "the liquid at a rolling boil",
        tool: "saucepan, wooden spoon",
        learned: "Belo Horizonte, Mercado Central, 2025",
      },
      note: {
        title: "At the counter",
        text: "The cook poured the milk without waiting for the foam to settle. “Fervendo!” she shouted to her helper: boiling, not hot.",
        signature: "Belo Horizonte, 2025",
      },
      which: "where you scald the starch",
      recipes: {
        "pao-de-queijo": {
          role: "The whole dough depends on it: the scalded starch holds the cheese and the eggs.",
        },
      },
    },

    /* ----- pound ----- */
    pound: {
      name: "Pounding in a mortar",
      sub: "in a krok, in a molcajete",
      lede: "Crushing rather than chopping: the pestle tears the fibers and releases the oils, which no blade can do.",
      peek: {
        tool: "a mortar: krok, molcajete or marble",
        measure: "a little at a time, hard before soft",
      },
      sketch: {
        alt: "Sketch: a pestle dropping straight into a mortar, then turning against the side",
      },
      names: [
        { where: "Thailand", gloss: "to pound, hence som tam" },
        { where: "Vietnam", gloss: "to pound" },
        { where: "Mexico", gloss: "to crush coarsely" },
      ],
      steps: [
        "Start with what is hard and dry (seeds, garlic, chile), with a pinch of coarse salt as an abrasive.",
        "Pound straight down, then crush with a circular motion against the side.",
        "Add the soft things next, herbs or tomato, and the liquids last.",
        "For som tam, barely pound in the [[krok|krok]]: you bruise the papaya, you don’t reduce it.",
      ],
      trap: "Putting everything in at once: the seeds roll under the leaves, and the leaves turn to juice before the seeds are broken.",
      tools: [
        { name: "Krok", note: "earthenware and a wooden pestle, for bruising" },
        { name: "Molcajete", note: "volcanic stone, for grinding" },
        { name: "Marble mortar", note: "the most common in France, for fine pastes" },
      ],
      record: {
        measure: "a little at a time, hard first",
        tool: "krok, molcajete",
        learned: "Vientiane, Khua Din market, 2024",
      },
      note: {
        title: "The sound of the market",
        text: "At Khua Din, you can tell the som tam aisle by its sound: a knock-knock of wood on clay, from everywhere at once.",
        signature: "Vientiane, 2024",
      },
      which: "pounded in a mortar",
      recipes: {
        "som-tam": { role: "The pestle bruises the papaya and the dressing together." },
        "larb-kai": { role: "The toasted sticky rice, pounded to a coarse powder." },
        "mole-poblano": { role: "The chiles and the spices, ground before cooking." },
      },
    },

    /* ----- keep ----- */
    macerate: {
      name: "Macerating",
      sub: "the garlic and chile of dấm tỏi",
      lede: "Leaving food to rest in a liquid that flavors and preserves it: vinegar, brine, alcohol. Time does the rest.",
      peek: {
        tool: "a clean glass jar",
        measure: "three days at least, away from the light",
      },
      sketch: {
        alt: "Sketch: a jar of vinegar, the garlic cloves and the chile rings floating in it",
      },
      names: [
        { where: "Vietnam", gloss: "to soak" },
        { where: "Japan", gloss: "to marinate, to pickle" },
      ],
      steps: [
        "Scald the jar and its lid, and let them air-dry.",
        "Put the food in: for a [[garlic-vinegar|dấm tỏi]], the peeled garlic and the sliced chile.",
        "Cover it completely with liquid: nothing should stick out.",
        "Close it and forget about it for three days at least, away from the light.",
      ],
      trap: "Letting a piece stick out: in the air, it is the first to mold, and the whole jar with it.",
      tools: [
        { name: "Glass jar with a lid", note: "never bare metal in contact with the vinegar" },
      ],
      record: {
        measure: "three days at least",
        tool: "glass jar",
        learned: "Hanoi, Bát Đàn Street, 2026",
      },
      which: "where you macerate",
      recipes: { "dam-toi": { role: "The garlic and the chile, three days in rice vinegar." } },
    },
  },
};
