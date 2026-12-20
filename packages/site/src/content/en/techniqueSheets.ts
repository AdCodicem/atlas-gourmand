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
        "Cut the vegetable into 5 cm lengths.",
        "Take a thin slice off one side, so it sits flat.",
        "Cut it into slabs 1 to 2 mm thick, with a knife or a mandoline.",
        "Stack three or four slabs.",
        "Cut them into sticks of the same width.",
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
      },
      note: {
        title: "No board",
        text: "In Laos as in Thailand, green papaya is often cut in the hand: the flesh is scored with quick, close strokes, then shaved off with the knife. A julienne peeler does the same work, with no risk to the fingers.",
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
      trap: "Mixing the trimmings in with the dice: rounded pieces cook at their own pace. Set them aside for a stock.",
      tools: [{ name: "Chef’s or paring knife" }],
      record: {
        measure: "4–5 mm dice",
        tool: "chef’s knife",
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
        "Peel the onion and the carrot.",
        "String the celery.",
        "Cut them into 1 to 1.5 cm dice: the longer the cooking, the bigger the dice can be.",
        "Sweat them without browning for a light stock, brown them for a dark one.",
      ],
      trap: "Cutting too fine for a long cooking: the dice fall apart and cloud the stock.",
      tools: [{ name: "Chef’s knife", note: "a large blade whose tip never leaves the board" }],
      record: {
        measure: "1–1.5 cm dice",
        tool: "chef’s knife",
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
        "For a round vegetable: quarter it lengthwise, then slice it into thin quarters.",
      ],
      trap: "Squares that are too thick: the soup takes longer to cook and the tender vegetables collapse before the others.",
      tools: [{ name: "Paring knife" }],
      record: {
        measure: "1 cm × 1–2 mm",
        tool: "paring knife",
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
        "Lay the vegetable across the board.",
        "Cut its end on the bias, the blade at 45°.",
        "Roll it a quarter turn toward the body, without changing the angle of the blade.",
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
      },
      note: {
        title: "The cleaver",
        text: "In a Chinese kitchen, the cleaver, càidāo, does it all: cutting, crushing garlic with the flat of the blade, scooping up from the board. The roll cut is made by turning the vegetable under the palm between strokes.",
      },
      which: "with a roll cut",
    },
    mince: {
      name: "Mincing",
      sub: "onion, shallot, herbs",
      lede: "Cutting an onion or a shallot into tiny dice without crushing it, or herbs into fine ribbons without bruising them.",
      peek: { tool: "a well-sharpened paring knife", measure: "2–3 mm dice" },
      sketch: {
        alt: "Quick pen sketch with a watercolor wash: on a board, the left hand holds half a shallot from above, its root kept, while the right slices it crosswise with a paring knife; tiny pink dice fall in front of the blade. Handwritten notes: keep the root; 2 to 3 mm.",
      },
      names: [
        { where: "Japan", gloss: "the crumb cut" },
        { where: "Spain", gloss: "to chop" },
      ],
      steps: [
        "Cut the shallot in half from tip to root.",
        "Lay it flat, keeping the root: it holds the layers together.",
        "Score it lengthwise every 2 to 3 mm, without cutting through the root.",
        "Make two or three horizontal cuts, one hand flat on top.",
        "Slice across: the tiny dice fall away on their own.",
        "For herbs: roll the leaves into a cigar, then slice them finely.",
      ],
      trap: "A dull blade: it crushes instead of slicing, the shallot weeps its juice and turns acrid.",
      tools: [{ name: "Paring knife", note: "freshly sharpened: the whole gesture depends on it" }],
      record: {
        measure: "2–3 mm dice",
        tool: "paring knife",
      },
      which: "that call for mincing",
      recipes: {
        "laab-moo": { role: "The mint and the cilantro, minced at the last moment." },
        "laab-kai": { role: "The mint and the cilantro, minced just before serving." },
        "laab-ped": {
          role: "The mint, the cilantro and the makrut lime leaves, minced at the last moment.",
        },
        "laab-pa": { role: "The mint and the cilantro, minced over the cooled fish." },
        "laab-tao-hu": { role: "The mint and the cilantro, minced at the last moment." },
        "laab-ngua": { role: "The mint and the cilantro, minced just before serving." },
        moussaka: { role: "The onion of the meat sauce, in tiny dice." },
      },
    },
    "slice-thin": {
      name: "Slicing thin",
      sub: "in thin, even slices",
      lede: "Thin slices, all the same thickness: the most common cut, and the least forgiving.",
      peek: { tool: "a paring knife, a mandoline", measure: "2–3 mm slices" },
      sketch: {
        alt: "Quick pen sketch with a watercolor wash: on a board, the left hand curled into a claw holds scallions while the right slices them, the blade against the knuckles; green rings fall in front, a whole scallion waits at the top. Handwritten notes: claw grip; 2 to 3 mm.",
      },
      names: [
        { where: "Japan", gloss: "the thin cut" },
        { where: "Vietnam", gloss: "slicing into thin strips" },
        { where: "China", gloss: "cutting into slices" },
      ],
      steps: [
        "Lay the vegetable flat.",
        "If it rolls, take off a thin slice to give it a base.",
        "Curl the fingertips into a claw: the blade slides against the knuckles, never against the nails.",
        "Move the hand along 2 to 3 mm with each cut, in a steady rhythm.",
      ],
      trap: "Watching the knife rather than the hand that guides it: the hand is what makes the thickness.",
      tools: [
        { name: "Paring knife or slicer" },
        { name: "Mandoline", note: "for very thin slices, all alike" },
      ],
      record: {
        measure: "2–3 mm",
        tool: "paring knife",
      },
      which: "that call for thin slicing",
      recipes: {
        "pho-bo": { role: "The scallions, sliced on the bias, over the broth." },
        ceviche: { role: "The red onion, in very thin slivers." },
        "laab-moo": { role: "The shallots, thinly sliced." },
        "laab-kai": { role: "The shallots, thinly sliced, with the herbs." },
        "laab-ped": { role: "The shallots, thinly sliced." },
        "laab-pa": { role: "The scallions, sliced at the last moment." },
        "laab-tao-hu": { role: "The shallots, thinly sliced." },
        "laab-ngua": { role: "The shallots, thinly sliced." },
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
        alt: "Quick pen sketch with a watercolor wash: on a wooden board, one hand holds a piece of raw beef while the other slices it with a chef’s knife, the blade across the fibers, an arrow along the blade; thin slices fall over in a fan in front of it. Handwritten notes: the blade across the fibers; 1 to 2 mm.",
      },
      names: [
        { where: "Vietnam", gloss: "slicing across the fiber" },
        { where: "Spain", gloss: "against the fiber" },
      ],
      steps: [
        "Find the direction of the fibers: fine lines running parallel across the surface of the meat.",
        "For raw beef, put the piece in the freezer for twenty minutes: firmer, it slices thinner.",
        "Set the blade perpendicular to the fibers.",
        "Slice in a single stroke, without sawing, 1 or 2 mm thick.",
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
      },
      which: "that call for slicing against the grain",
      recipes: {
        "pho-bo": {
          role: "The raw beef shank of the bò tái, seared by the broth in the bowl.",
        },
      },
    },
    "hand-chop": {
      name: "Chopping by hand",
      sub: "raw meat or fish, with a cleaver",
      lede: "Chopping raw meat or fish with a cleaver, folding it back over itself again and again: it stays coarse and airy, which a grinder can’t give.",
      peek: { tool: "a cleaver and a wooden block", measure: "5–10 min, coarse and airy" },
      sketch: {
        alt: "Quick pen sketch with a watercolor wash: on a round wooden block, two hands chop in rhythm, a cleaver in each, a pile of coarsely chopped meat; a curved arrow shows the mince folded over with the flat of the blade and the block’s quarter turn. Handwritten notes: fold, turn a quarter; coarse and airy.",
      },
      names: [
        { where: "Laos", gloss: "chopping into small pieces, mostly meat" },
        { where: "Thailand", gloss: "striking with the blade, in quick, repeated blows" },
        { where: "Vietnam" },
      ],
      steps: [
        "Cut the meat or fish into strips, or into cubes smaller than 1 cm.",
        "Lay them on a wooden block.",
        "Chop with a sharp cleaver, from one side of the pile to the other.",
        "With the flat of the blade, fold the mince back over itself.",
        "Give the block a quarter turn, and chop again.",
        "Keep going 5 to 10 minutes, until coarse and airy: it can be felt under the blade, and heard.",
        "If there’s a lot, chop it in several small batches: it goes faster.",
      ],
      trap: "Running the food processor nonstop: the meat turns to mush. If one has to be used, pulse it, and stop at a coarse mince.",
      tools: [
        { name: "Cleaver", note: "heavy and sharp; failing that, a large knife" },
        { name: "Wooden chopping block", note: "in Laos, set on the floor" },
      ],
      record: {
        measure: "5–10 min, coarse and airy",
        tool: "cleaver, wooden block",
      },
      note: {
        title: "Down at floor level",
        text: "In Laos, the chopping board, the khiang, often has legs and sits on the floor: the cook chops sitting on a low stool, or on the bottom step of the doorway. For celebrations, the men help cut and chop the meat for the laab.",
      },
      which: "that call for chopping by hand",
      recipes: {
        "laab-moo": {
          role: "The pork, in strips then under the cleaver, to a coarse, airy mince.",
        },
        "laab-kai": { role: "The chicken, chopped the same way." },
        "laab-ped": { role: "The breast meat; its skin is rendered separately." },
        "laab-pa": { role: "The fish fillets, folded back over themselves again and again." },
        "laab-tao-hu": { role: "The fried tofu, chopped coarse, never to a paste." },
        "laab-ngua": { role: "The beef, chopped with a cleaver, to eat raw or cooked." },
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
        alt: "Quick pen sketch with a watercolor wash: in a cast-iron pan with no fat, a hand stirs sticky rice grains turning golden with a wooden spatula, a wisp of smoke above; arrows for the movement. Handwritten notes: no oil; keep stirring.",
      },
      names: [
        { where: "Mexico", gloss: "to toast until blackened, on the comal" },
        { where: "Vietnam", gloss: "to dry-roast" },
        { where: "Thailand, Laos", gloss: "to dry-roast, hence khao khua" },
      ],
      steps: [
        "Heat the pan empty, over medium heat, without oil.",
        "For spices, tip them in and stir constantly for one to two minutes, until fragrant.",
        "For the phở’s onion and ginger, lay them cut in half, cut side down.",
        "Let them blacken without touching them.",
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
      },
      note: {
        title: "The comal",
        text: "In Mexico, dried chiles go on the comal, the griddle, just long enough to soften and turn fragrant, turned with the fingertips. A few seconds too long and they burn: the whole sauce turns bitter.",
      },
      which: "that call for dry-toasting",
      recipes: {
        "pho-bo": { role: "The onion and the ginger, charred before going into the broth." },
        "laab-moo": { role: "The sticky rice, dry-toasted then pounded: the khao khua." },
        "laab-kai": {
          role: "The galangal, shallot, garlic, eggplants and chile, dry-toasted for the kheuang lap.",
        },
        "laab-ped": { role: "The sticky rice, dry-toasted for the khao khua." },
        "laab-pa": {
          role: "The galangal, shallot, garlic and eggplants, charred for the paste, and the rice for the khao khua.",
        },
        "laab-tao-hu": { role: "The sticky rice, dry-toasted then pounded: the khao khua." },
        "laab-ngua": { role: "The sticky rice, dry-toasted then pounded: the khao khua." },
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
      sketch: {
        alt: "Quick pen sketch with a watercolor wash: over a gas flame, a large pot of golden broth with bones in it, a few bubbles at the surface, a little steam; in the foreground, a hand turns the stove’s knob, a curved arrow for the movement. Handwritten notes: a few bubbles rise, one by one; turn the heat down at once.",
      },
      names: [
        { where: "Vietnam", gloss: "to simmer for a long time, bones above all" },
        { where: "Japan", gloss: "the gentlest flame" },
      ],
      steps: [
        "Bring the liquid to a boil.",
        "Turn the heat down at once.",
        "Find the setting where a few bubbles rise, one by one, without the surface moving.",
        "Half-cover it if need be.",
        "Check now and then: the heat drifts.",
      ],
      trap: "Letting it boil: the meat shrinks and toughens, the fat mixes into the liquid and the broth turns cloudy.",
      tools: [{ name: "Heavy-bottomed pot", note: "it holds an even heat for hours" }],
      record: {
        measure: "85–95 °C",
        tool: "heavy-bottomed pot",
      },
      which: "that simmer",
      recipes: {
        "pho-bo": { role: "Three hours of simmering for the broth, never a boil." },
        "mrouzia-tagine": {
          role: "The lamb, over a very low heat, until it falls apart at the touch of a fork.",
        },
        "mole-poblano": { role: "The turkey, gently simmered in the sauce." },
        "laab-kai": { role: "The carcass, twenty minutes, for the laab’s broth." },
        "laab-pa": {
          role: "The fish skin, with the lemongrass and the makrut lime leaves, fifteen minutes.",
        },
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
      sketch: {
        alt: "Quick pen sketch with a watercolor wash: a hand draws a skimmer flat just under the surface of a large pot of broth with bones in it, the gray foam gathered on one side; a curved arrow runs from the edge toward the center; beside it, a bowl of water with the skimmed foam floating in it. Handwritten notes: flat under the surface; from one edge toward the center.",
      },
      names: [
        { where: "Vietnam", gloss: "to remove the foam" },
        { where: "Japan", gloss: "removing the bitterness" },
      ],
      steps: [
        "Bring it gently to a simmer: the foam forms better when the water heats without boiling all at once.",
        "Pass the skimmer flat under the surface, from the edge toward the center, without stirring the bottom.",
        "Dip the skimmer in the bowl of cold water between passes.",
        "Keep going as long as any rises.",
        "After that, skim again now and then.",
      ],
      trap: "Letting it boil: the foam breaks up into particles that stay suspended, and no pass will catch them.",
      tools: [
        { name: "Skimmer", note: "or a ladle, held almost flat" },
        { name: "A bowl of cold water", note: "to rinse the skimmer" },
      ],
      record: {
        measure: "the first 20 minutes",
        tool: "skimmer, bowl of cold water",
      },
      note: {
        title: "Clear as tea",
        text: "A Hanoi phở is judged first by its broth, which must stay clear. Hence the scum taken off from the first boil, then a simmer, never a boil, which would stir the fat back in.",
      },
      which: "that call for skimming",
      recipes: {
        "pho-bo": { role: "A phở broth is judged by its clarity." },
        "laab-kai": { role: "The carcass broth, skimmed as it simmers." },
        "laab-pa": { role: "The fish-skin broth, skimmed as it simmers." },
      },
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
        alt: "Quick pen sketch with a watercolor wash, in two steps: 1, a hand lowers a wire-mesh noodle basket on a long wooden handle, filled with noodles, into a saucepan at a rolling boil; 2, it lifts the basket above the pan, a double arrow for the shake, the water dripping off. Handwritten notes: 10 to 30 seconds; drain with one shake.",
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
        "Drain with a shake.",
        "Serve at once.",
        "For a vegetable, then plunge it into ice water to set its color.",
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
      },
      which: "that call for blanching",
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
        alt: "Quick pen sketch with a watercolor wash, in two steps: 1, a hand squeezes a lime in a lever press above a glass bowl full of raw fish cubes, the juice running, a whole lime and a half beside it; 2, a spoon turns the cubes, now white and opaque. Handwritten notes: don’t press too hard; 2 to 5 minutes.",
      },
      names: [
        {
          where: "Philippines",
          gloss: "raw fish in vinegar or citrus",
        },
        { where: "Tahiti", gloss: "raw fish" },
      ],
      steps: [
        "Cut a very fresh white fish into 2 cm cubes.",
        "Salt it.",
        "Squeeze the limes at the last moment, without forcing: squeezed too hard, they turn the juice bitter.",
        "Pour the juice over the fish and stir.",
        "Count 2 to 5 minutes: the outside turns white, the center stays pearly.",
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
      },
      note: {
        title: "Heritage",
        text: "In Peru, ceviche has been declared cultural heritage of the nation since 2004; in 2023, UNESCO inscribed the practices and knowledge tied to its preparation on its list of the intangible cultural heritage of humanity.",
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
        alt: "Quick pen sketch with a watercolor wash, in two steps: 1, in a bowl wedged on a rolled-up dish towel, one hand whisks the yolk while the other pours oil from a small jug, a drop at a time, a curved arrow for the whisk; 2, the emulsion pale and thick, the whisk still turning, the oil poured in a thin stream. Handwritten notes: drop by drop; then in a thin stream.",
      },
      names: [
        { where: "Catalonia", gloss: "garlic and oil" },
        { where: "Lebanon", gloss: "garlic whipped with oil, no egg" },
      ],
      steps: [
        "Take the ingredients out ahead of time: a yolk and an oil at the same temperature come together better.",
        "Wedge the bowl on a rolled-up dish towel.",
        "Whisk the yolk with the mustard.",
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
      },
      note: {
        title: "No egg",
        text: "Lebanese toum rises without egg: garlic alone, pounded or blended, emulsifies the oil poured in a thin stream, with a dash of lemon now and then. It comes out white and firm as whipped cream.",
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
        alt: "Quick pen sketch with a watercolor wash, in two steps: 1, a hand pours the steaming milk from a small saucepan onto the starch in a bowl; 2, a wooden spoon stirs the lumpy dough round. Handwritten note: all at once, never in a thin stream.",
      },
      names: [
        { where: "Brazil", gloss: "scalding the polvilho" },
        { where: "Japan", gloss: "the scalded flour of milk bread" },
        { where: "China", gloss: "the boiling-water dough for dumplings" },
      ],
      steps: [
        "Put the starch and the salt in a large bowl: stirring fast takes room.",
        "Bring the liquid and the fat to a rolling boil, not a simmer: the heat makes the grains swell.",
        "Pour it over the starch all at once, never in a thin stream.",
        "Stir right away with the wooden spoon, hard, until there’s no dry powder left.",
        "Let the dough cool, lumpy, sticky and translucent in places: hot, it would cook the eggs.",
      ],
      trap: "Rescuing a dough that’s too soft with raw starch. It hasn’t been scalded, it takes up the liquid badly and dries everything out. Let the dough cool instead: it firms up as it does.",
      tools: [
        { name: "A saucepan", note: "to bring the liquid to a rolling boil" },
        { name: "A wooden spoon", note: "or a mixer, dough hooks, on low speed" },
      ],
      record: {
        measure: "the liquid at a rolling boil",
        tool: "saucepan, wooden spoon",
      },
      note: {
        title: "Fervendo",
        text: "In Brazil, the pão de queijo recipe says “fervendo”: the milk and oil go onto the polvilho at a boil, without waiting for the foam to settle. Part of the starch gels, and that is what gives the middle its stretch.",
      },
      which: "that call for scalding the starch",
      recipes: {
        "pao-de-queijo": {
          role: "The whole dough depends on it: the scalded starch holds the cheese and the eggs.",
        },
      },
    },
    knead: {
      name: "Kneading",
      sub: "a dough, by hand",
      lede: "Pressing, stretching and folding a dough, over and over. With wheat flour, gluten forms and lines up into a stretchy network that will hold the gas from the yeast.",
      peek: {
        tool: "the hands, on a lightly floured surface",
        measure: "about ten minutes, until the dough is smooth",
      },
      sketch: {
        alt: "Quick pen sketch with a watercolor wash: two hands on a large ball of dough on a floured wooden board; the palm of one presses it flat and pushes it away, a straight arrow; the other holds its edge. A curved arrow for the fold brought back, two arcing arrows at the foot of the ball for the quarter turn. Handwritten note: until it no longer sticks.",
      },
      names: [
        { where: "Italy", gloss: "to knead, from pasta, dough" },
        { where: "India", gloss: "to knead; also to braid" },
        { where: "Arab world", gloss: "to knead; the dough is ʿajīn" },
      ],
      steps: [
        "Gather the dough into a ball on a lightly floured work surface.",
        "Press it down and push it away with the heel of the hand.",
        "Fold it back over itself.",
        "Give it a quarter turn, and start again.",
        "Keep going for about ten minutes, until the dough is smooth, stretchy and no longer sticks to the fingers.",
        "To check, stretch a small piece between the fingers: it should thin out enough to let light through without tearing. If it tears, knead for 2 more minutes.",
      ],
      trap: "Adding flour as soon as the dough sticks. It always sticks at first; kneading is what makes it smooth. Too much flour makes it dry and dense. Flour the surface only lightly, and keep going.",
      tools: [
        { name: "The hands", note: "the heel of the hand above all" },
        { name: "A stand mixer", note: "dough hook, on low speed" },
      ],
      record: {
        measure: "about ten minutes, until the dough is smooth",
        tool: "the hands",
      },
      note: {
        title: "Pistrix",
        text: "The French verb pétrir comes from Late Latin pistrire, from pistrix, “she who kneads.” Chrétien de Troyes already writes pestrir, around 1180.",
      },
      which: "that call for kneading the dough",
      recipes: {
        "flamiche-au-maroilles": {
          role: "Ten minutes of kneading make the supple dough that will rise in an hour.",
        },
        "pao-de-queijo": {
          role: "The eggs go in by hand, one at a time: a gluten-free dough that only needs to come together.",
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
        alt: "Quick pen sketch with a watercolor wash: a hand holds a long wooden pestle upright in a terracotta mortar, toasted rice half ground to powder at the bottom; a straight arrow for the pestle falling, a curved arrow for it grinding round against the wall. Handwritten notes: a little at a time; hard things first.",
      },
      names: [
        { where: "Thailand", gloss: "to pound, hence som tam" },
        { where: "Vietnam", gloss: "to pound" },
        { where: "Mexico", gloss: "to crush coarsely" },
      ],
      steps: [
        "Start with what is hard and dry (seeds, garlic, chile), with a pinch of coarse salt as an abrasive.",
        "Pound straight down.",
        "Then crush with a circular motion against the side.",
        "Add the soft things, herbs or tomato.",
        "Pour in the liquids last.",
        "For som tam, barely pound in the [[krok|krok]]: the papaya is bruised, not reduced.",
      ],
      trap: "Putting everything in at once: the seeds roll under the leaves, and the leaves turn to juice before the seeds are broken.",
      tools: [
        { name: "Krok", note: "earthenware and a wooden pestle, for bruising" },
        { name: "Molcajete", note: "volcanic stone, for grinding" },
        { name: "Marble mortar", note: "smooth and heavy, for fine pastes" },
      ],
      record: {
        measure: "a little at a time, hard first",
        tool: "krok, molcajete",
      },
      note: {
        title: "The sound of the market",
        text: "Som tam’s Thai nickname, “pok pok,” mimics the sound of the wooden pestle on the clay mortar.",
      },
      which: "pounded in a mortar",
      recipes: {
        "som-tam": { role: "The pestle bruises the papaya and the dressing together." },
        "laab-moo": { role: "The toasted sticky rice, pounded to a coarse powder." },
        "laab-kai": { role: "The grilled paste, pounded in the mortar: the kheuang lap." },
        "laab-ped": { role: "The toasted sticky rice, pounded to a coarse powder." },
        "laab-pa": {
          role: "The charred aromatics, pounded to a black paste with the eggplant skins.",
        },
        "laab-tao-hu": { role: "The toasted sticky rice, pounded to a coarse powder." },
        "laab-ngua": { role: "The toasted sticky rice, pounded to a coarse powder." },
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
        alt: "Quick pen sketch with a watercolor wash, in two steps: 1, a hand pours vinegar from a bottle into an open clamp-top jar over garlic cloves and red chile rings; 2, the jar full and closed on its red seal, the garlic and chile under the vinegar. Handwritten notes: nothing must stick out; three days at least.",
      },
      names: [
        { where: "Vietnam", gloss: "to soak" },
        { where: "Japan", gloss: "to marinate, to pickle" },
      ],
      steps: [
        "Scald the jar and its lid.",
        "Let them air-dry.",
        "Put the food in: for a [[garlic-vinegar|dấm tỏi]], the peeled garlic and the sliced chile.",
        "Cover it completely with liquid: nothing should stick out.",
        "Close the jar and forget about it for three days at least, away from the light.",
      ],
      trap: "Letting a piece stick out: in the air, it is the first to mold, and the whole jar with it.",
      tools: [
        { name: "Glass jar with a lid", note: "never bare metal in contact with the vinegar" },
      ],
      record: {
        measure: "three days at least",
        tool: "glass jar",
      },
      which: "that call for macerating",
      recipes: { "dam-toi": { role: "The garlic and the chile, three days in rice vinegar." } },
    },
  },
};
