---
"@atlas-gourmand/ui": minor
---

New `UnitConverter` component and pure-logic `conversion.ts` — the journal's measures, for what readers bring home: Chicago cups, London pints, a grandmother's mustard glass, a British gas mark.

`convert(qty, from, to, { food?, fan? })` handles masses, volumes and oven temperatures over its own unit set, `MeasureUnit` (`MEASURE_UNITS`): metric, spoons (« c. à s. » is 15 ml as in the recipes; the US tablespoon, 14.8 ml, and the Australian one, 20 ml, are units of their own), US and metric cups, US and imperial fluid ounces, pints, quarts and gallons — derived from their exact fluid ounce —, ounces and pounds, the old French household measures (liqueur glass, coffee cup, yogurt pot, teacup, mustard glass, water glass, bowl) and the oven (°C, °F, French thermostat, gas mark). The recipes' `Unit` type doesn't change.

A mass only becomes a volume through the foodstuff: `Foodstuff` gains `density` (g/ml, measured the kitchen way — a powder spooned in and leveled, never packed), `densityNote` and `measures` — the measures only that foodstuff knows, in grams (a stick or a knob of butter, a pinch of salt, a medium or large egg — weighed in the shell, the middle of size grades M and L; `namesFood` keeps « 2 gros œufs » from reading « … d'œuf », `note` says « coquille comprise » under the result). Without a foodstuff, the conversion answers `needs-food` rather than assume water.

Results are written the way they are measured: metric in French decimals (three significant digits, two once a density is involved), spoons and household measures in ⅛ ¼ ⅓ ½ ⅔ ¾, a cup topped up with its spoons (« ¾ cup US + 2 c. à s. »), pounds with their ounces, temperatures by fives, the thermostat at 30 °C a step (« th. 6-7 » between two graduations), gas marks from their Fahrenheit definition. « ≈ » is computed: a household measure, a density, or a rounding more than 2 % off. `fan` takes 20 °C off for a fan oven, never off a gas mark. `parseQty` reads « 1,5 », « ¾ », « 1 ½ », « 3/4 ».

Unit lists are filed by `groupUnits`: metric, French spoons, the old French household measures, then one section per country — United States, United Kingdom, Australia —, then the oven; ounces and pounds appear under both the US and the UK (`also`).

`UnitConverter` lays it out in a card: quantity, source unit, swap, target unit, then the foodstuff — only those in `pantry` carrying a density or measures of their own are listed, and theirs join the unit lists under their name — or, for a temperature, the fan-oven box. Container queries: one line from 560px of container, stacked below.

`Select` options accept `group`: consecutive options sharing it go under an `optgroup`.

New exports: `UnitConverter`, `convert`, `formatConversion`, `parseQty`, `resolveUnit`, `targetUnits`, `groupUnits`, `isMeasureUnit`, `FAN_OFFSET_C`, `GAS_MARKS`, `MEASURE_GROUPS`, `MEASURE_UNITS`, and the types `UnitConverterProps`, `Conversion`, `ConvertedPart`, `ConvertOptions`, `Dimension`, `FoodMeasure`, `MeasureGroup`, `MeasureUnit`, `MeasureUnitDef`, `ResolvedUnit`.

The mockup gains a **Conversions** screen (header navigation): the converter over the pantry, a dozen cupboard basics with their density, and a memo of six tables computed by `convert` — the French spoons and household measures, a spoon of each foodstuff in grams, the thermostat in °C, then American, British and Australian measures. The recipe page links to it under its ingredient list.
