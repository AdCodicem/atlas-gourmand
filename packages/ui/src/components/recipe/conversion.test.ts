import { describe, expect, it } from "vitest";
import { grammarOf } from "../../i18n/grammar";
import { isPseudo, PSEUDO } from "../../i18n/pseudo";
import {
  convert,
  formatConversion,
  GAS_MARKS,
  groupUnits,
  isMeasureUnit,
  MEASURE_GROUPS,
  MEASURE_UNITS,
  measureGroups,
  measureLabel,
  measureName,
  parseQty,
  resolveUnit,
  targetUnits,
  writeQty,
  type Conversion,
} from "./conversion";
import { DEMO_PANTRY } from "./scaling";

const flour = DEMO_PANTRY["wheat-flour"];
const butter = DEMO_PANTRY.butter;
const salt = DEMO_PANTRY["fine-salt"];
const egg = DEMO_PANTRY.egg;
/** Narrow no-break space: the French thousands separator Intl writes. */
const NNBSP = " ";

/** The result as a reader sees it — « ≈ » included. */
function read(c: Conversion): string {
  if (!c.ok) return `!${c.reason}`;
  return `${c.approx ? "≈ " : ""}${formatConversion(c.parts)}`;
}

describe("convert — within a dimension", () => {
  it("converts between metric units, three significant digits", () => {
    expect(read(convert(250, "g", "kg"))).toBe("0,25 kg");
    expect(read(convert(1.5, "l", "cl"))).toBe("150 cl");
    expect(read(convert(1234.4, "g", "g"))).toBe(`1${NNBSP}234 g`);
  });

  it("the standard tablespoon is 15 ml, its American and Australian cousins keep their own", () => {
    expect(read(convert(1, "tbsp", "ml"))).toBe("15 ml");
    expect(read(convert(1, "us-tbsp", "ml"))).toBe("14,8 ml");
    expect(read(convert(1, "au-tbsp", "ml"))).toBe("20 ml");
    expect(read(convert(1, "tsp", "ml"))).toBe("5 ml");
  });

  it("writes spoons in the fractions a measuring set carries", () => {
    expect(read(convert(7.5, "ml", "tbsp"))).toBe("½ c. à s.");
    expect(read(convert(45, "ml", "tsp"))).toBe("9 c. à c.");
    expect(read(convert(22.5, "ml", "tbsp"))).toBe("1 ½ c. à s.");
  });

  it("goes back to decimals below an eighth rather than write 0", () => {
    expect(read(convert(0.2, "ml", "tsp"))).toBe("0,04 c. à c.");
  });

  it("tells US and imperial volumes apart", () => {
    expect(read(convert(1, "us-pint", "ml"))).toBe("473 ml");
    expect(read(convert(1, "uk-pint", "ml"))).toBe("568 ml");
    expect(read(convert(1, "us-fl-oz", "ml"))).toBe("29,6 ml");
    expect(read(convert(1, "uk-fl-oz", "ml"))).toBe("28,4 ml");
    expect(read(convert(1, "uk-gallon", "l"))).toBe("4,55 l");
    expect(read(convert(1, "us-gallon", "l"))).toBe("3,79 l");
  });

  it("converts avoirdupois masses", () => {
    expect(read(convert(1, "oz", "g"))).toBe("28,3 g");
    expect(read(convert(1, "lb", "g"))).toBe("454 g");
    expect(read(convert(100, "g", "oz"))).toBe("3,53 oz");
  });

  it("writes pounds and the ounces left over", () => {
    expect(read(convert(567, "g", "lb"))).toBe("1 lb + 4 oz");
    expect(read(convert(907.18, "g", "lb"))).toBe("2 lb");
    expect(read(convert(200, "g", "lb"))).toBe("0,441 lb");
  });

  it("marks a household measure « ≈ »", () => {
    expect(read(convert(1, "mustard-glass", "cl"))).toBe("≈ 20 cl");
    expect(read(convert(1, "bowl", "ml"))).toBe("≈ 350 ml");
    expect(read(convert(250, "ml", "yogurt-pot"))).toBe("≈ 2 pots de yaourt");
  });
});

describe("convert — cups", () => {
  it("a US cup is 236.6 ml, a metric cup 250 ml", () => {
    expect(read(convert(1, "us-cup", "ml"))).toBe("237 ml");
    expect(read(convert(1, "metric-cup", "ml"))).toBe("250 ml");
  });

  it("stands a cup measure alone when it lands within 2 %", () => {
    expect(read(convert(177.44, "ml", "us-cup"))).toBe("¾ cup US");
    expect(read(convert(80, "ml", "us-cup"))).toBe("⅓ cup US");
    expect(read(convert(500, "ml", "metric-cup"))).toBe("2 cups métriques");
  });

  it("tops a cup up with spoons, as it is measured — « ¾ cup + 2 c. à s. »", () => {
    // ¾ cup + 2 US tbsp = 14 US tbsp = 207 ml
    const c = convert(207.01, "ml", "us-cup");
    expect(read(c)).toBe("¾ cup US + 2 c. à s.");
    expect(c.ok && c.parts).toEqual([
      { qty: "¾", unit: "cup US" },
      { qty: "2", unit: "c. à s." },
    ]);
  });

  it("stands on the next cup measure when the spoons round up to it", () => {
    // ¼ cup minus a quarter teaspoon: the spoons would add up to exactly ¼ cup
    expect(read(convert(59.15 - 1.2, "ml", "us-cup"))).toBe("≈ ¼ cup US");
  });

  it("writes the smallest amounts in teaspoon fractions, never a decimal of a cup", () => {
    expect(read(convert(1.2, "ml", "us-cup"))).toBe("≈ ¼ c. à c.");
  });

  it("goes down to spoons alone under a quarter cup", () => {
    // 3 US tbsp + 1 US tsp
    expect(read(convert(49.29, "ml", "us-cup"))).toBe("3 c. à s. + 1 c. à c.");
  });
});

describe("convert — mass ↔ volume through a density", () => {
  it("100 g of wheat flour, in liters", () => {
    expect(read(convert(100, "g", "l", { food: flour }))).toBe("≈ 0,19 l");
  });

  it("keeps two significant digits: a density can't vouch for a third", () => {
    expect(read(convert(1, "tbsp", "g", { food: flour }))).toBe("≈ 8 g");
    expect(read(convert(100, "g", "l", { food: DEMO_PANTRY.honey }))).toBe("≈ 0,07 l");
  });

  it("a US cup of flour weighs ≈ 125 g", () => {
    const c = convert(1, "us-cup", "g", { food: flour });
    expect(read(c)).toBe("≈ 125 g");
    expect(c.ok && c.usedDensity).toBe(true);
  });

  it("refuses to cross from mass to volume without a foodstuff", () => {
    expect(read(convert(100, "g", "ml"))).toBe("!needs-food");
  });

  it("refuses when the foodstuff carries no density", () => {
    expect(read(convert(100, "g", "ml", { food: DEMO_PANTRY.water }))).toBe("!no-density");
  });

  it("doesn't use the density when the dimensions already match", () => {
    const c = convert(100, "g", "oz", { food: flour });
    expect(read(c)).toBe("3,53 oz");
    expect(c.ok && c.usedDensity).toBe(false);
  });
});

describe("convert — a foodstuff's own measures", () => {
  it("a stick of butter is 113 g, half a cup", () => {
    expect(read(convert(1, "stick", "g", { food: butter }))).toBe("113 g");
    expect(read(convert(2, "stick", "us-cup", { food: butter }))).toBe("≈ 1 cup US");
    expect(read(convert(170, "g", "stick", { food: butter }))).toBe("1 ½ stick");
  });

  it("a knob of butter or a pinch of salt is a guess: « ≈ »", () => {
    expect(read(convert(2, "knob", "g", { food: butter }))).toBe("≈ 30 g");
    expect(read(convert(3, "pinch", "g", { food: salt }))).toBe("≈ 1,2 g");
  });

  it("weighs an egg in the shell, by its size grade", () => {
    expect(read(convert(1, "medium", "g", { food: egg }))).toBe("≈ 58 g");
    expect(read(convert(2, "large", "g", { food: egg }))).toBe("≈ 136 g");
    expect(read(convert(200, "g", "large", { food: egg }))).toBe("≈ 3 gros œufs");
    expect(read(convert(3, "medium", "large", { food: egg }))).toBe("≈ 2 ½ gros œufs");
  });

  it("doesn't know a stick without butter", () => {
    expect(read(convert(1, "stick", "g"))).toBe("!unknown-unit");
    expect(read(convert(1, "stick", "g", { food: flour }))).toBe("!unknown-unit");
  });
});

describe("convert — oven", () => {
  it("goes from Fahrenheit to Celsius on the dial's step of five — « ≈ » once a degree is lost", () => {
    expect(read(convert(350, "fahrenheit", "celsius"))).toBe("≈ 175 °C");
    expect(read(convert(200, "celsius", "fahrenheit"))).toBe("≈ 390 °F");
    expect(read(convert(180, "celsius", "fahrenheit"))).toBe("≈ 355 °F");
    expect(read(convert(60, "celsius", "fahrenheit"))).toBe("140 °F");
  });

  it("thermostat 6 is 180 °C — and between two graduations the French write both", () => {
    expect(read(convert(6, "thermostat", "celsius"))).toBe("180 °C");
    expect(read(convert(180, "celsius", "thermostat"))).toBe("th. 6");
    expect(read(convert(195, "celsius", "thermostat"))).toBe("th. 6-7");
  });

  it("reads gas marks by their Fahrenheit definition", () => {
    expect(read(convert(4, "gas-mark", "fahrenheit"))).toBe("350 °F");
    expect(read(convert(350, "fahrenheit", "gas-mark"))).toBe("gas mark 4");
    expect(read(convert(180, "celsius", "gas-mark"))).toBe("≈ gas mark 4");
    expect(read(convert(0.5, "gas-mark", "fahrenheit"))).toBe("250 °F");
    // 120 °C is 248 °F: two degrees short of mark ½, which doesn't show on the dial
    expect(read(convert(120, "celsius", "gas-mark"))).toBe("gas mark ½");
  });

  it("stops at the ends of a dial, read from either side", () => {
    expect(read(convert(0, "thermostat", "celsius"))).toBe("!out-of-range");
    expect(read(convert(12, "thermostat", "celsius"))).toBe("!out-of-range");
    expect(read(convert(300, "celsius", "gas-mark"))).toBe("!out-of-range");
    expect(read(convert(12, "gas-mark", "celsius"))).toBe("!out-of-range");
    expect(read(convert(400, "celsius", "thermostat"))).toBe("!out-of-range");
  });

  it("takes 20 °C off for a fan oven, but never off a gas mark", () => {
    expect(read(convert(180, "celsius", "celsius", { fan: true }))).toBe("160 °C");
    expect(read(convert(350, "fahrenheit", "celsius", { fan: true }))).toBe("≈ 155 °C");
    expect(read(convert(180, "celsius", "gas-mark", { fan: true }))).toBe("≈ gas mark 4");
  });

  it("never mixes a temperature with a quantity", () => {
    expect(read(convert(180, "celsius", "g"))).toBe("!incompatible");
  });

  it("never prints a negative zero", () => {
    expect(read(convert(31, "fahrenheit", "celsius"))).toBe("0 °C");
  });

  it("allows temperatures below zero, but no negative quantity", () => {
    expect(read(convert(0, "fahrenheit", "celsius"))).toBe("≈ −20 °C");
    expect(read(convert(-5, "g", "oz"))).toBe("!invalid");
  });
});

describe("targetUnits", () => {
  it("offers only temperatures from a temperature", () => {
    expect(targetUnits("celsius")).toEqual(["celsius", "fahrenheit", "thermostat", "gas-mark"]);
  });

  it("offers every mass and volume from a quantity, even before a foodstuff is chosen", () => {
    const units = targetUnits("g");
    expect(units).toContain("lb");
    expect(units).toContain("us-cup");
    expect(units).not.toContain("celsius");
  });

  it("adds the foodstuff's own measures", () => {
    expect(targetUnits("g", butter)).toContain("stick");
    expect(targetUnits("g")).not.toContain("stick");
  });
});

describe("groupUnits", () => {
  it("files the units under the metric system, then one section per country", () => {
    const sections = groupUnits(["g", "tbsp", "bowl", "us-cup", "uk-pint", "au-tbsp", "celsius"]);
    expect(sections).toEqual([
      ["Métrique", ["g"]],
      ["Cuillères", ["tbsp"]],
      ["Mesures d'autrefois", ["bowl"]],
      ["États-Unis", ["us-cup"]],
      ["Royaume-Uni", ["uk-pint"]],
      ["Australie", ["au-tbsp"]],
      ["Four", ["celsius"]],
    ]);
  });

  it("lists ounces and pounds under both the US and the UK", () => {
    const sections = Object.fromEntries(groupUnits(["oz", "lb", "metric-cup"]));
    expect(sections["États-Unis"]).toEqual(["oz", "lb"]);
    expect(sections["Royaume-Uni"]).toEqual(["oz", "lb"]);
    expect(sections["Australie"]).toEqual(["metric-cup"]);
  });

  it("leaves a foodstuff's own measures to the caller", () => {
    expect(groupUnits(["stick"])).toEqual([]);
    expect(isMeasureUnit("constructor")).toBe(false);
  });
});

describe("parseQty", () => {
  it("reads quantities the way recipes write them", () => {
    expect(parseQty("100")).toBe(100);
    expect(parseQty("1,5")).toBe(1.5);
    expect(parseQty("1.5")).toBe(1.5);
    expect(parseQty("¾")).toBe(0.75);
    expect(parseQty("1 ½")).toBe(1.5);
    expect(parseQty("1½")).toBe(1.5);
    expect(parseQty("3/4")).toBe(0.75);
    expect(parseQty("1 3/4")).toBe(1.75);
    expect(parseQty("  2  ")).toBe(2);
    expect(parseQty("-18")).toBe(-18);
    expect(parseQty("1 000")).toBe(1000);
    expect(parseQty("1\u202f250,5")).toBe(1250.5);
  });

  it("doesn't take « 13/4 » for one and three quarters", () => {
    expect(parseQty("13/4")).toBe(3.25);
  });

  it("returns undefined for anything else", () => {
    expect(parseQty("")).toBeUndefined();
    expect(parseQty("abc")).toBeUndefined();
    expect(parseQty("1/0")).toBeUndefined();
    expect(parseQty("1,5 ½")).toBeUndefined();
    expect(parseQty("1..5")).toBeUndefined();
  });
});

describe("the tables", () => {
  it("defines US and imperial volumes from their fluid ounce, exactly", () => {
    expect(MEASURE_UNITS["us-gallon"].base).toBeCloseTo(3785.411784, 6);
    expect(MEASURE_UNITS["uk-gallon"].base).toBeCloseTo(4546.09, 6);
    expect(MEASURE_UNITS["us-cup"].base).toBeCloseTo(236.5882365, 6);
  });

  it("gas marks climb 25 °F a mark from mark 1", () => {
    for (const [mark, f] of GAS_MARKS) if (mark >= 1) expect(f).toBe(250 + 25 * mark);
  });
});

describe("in English", () => {
  const en = grammarOf("en");
  /** The result as an English reader sees it. */
  const readEn = (...args: Parameters<typeof convert>) => {
    const c = convert(args[0], args[1], args[2], args[3], en);
    return read(c);
  };
  /** The English pantry's words over the demo's structure: content comes in its language. */
  const enFlour = { ...flour, name: "wheat flour", densityNote: "spooned in and leveled" };
  const enEgg = {
    ...egg,
    name: "egg",
    measures: egg.measures!.map((m) => ({
      ...m,
      label: m.id === "large" ? (["large egg", "large eggs"] as [string, string]) : m.label,
    })),
  };

  it("writes decimals with a point and groups thousands with a comma", () => {
    expect(readEn(1500, "g", "kg")).toBe("1.5 kg");
    expect(readEn(250, "g", "kg")).toBe("0.25 kg");
    expect(readEn(1234.4, "g", "g")).toBe("1,234 g");
    expect(readEn(1, "us-tbsp", "ml")).toBe("14.8 ml");
    expect(readEn(100, "g", "l", { food: enFlour })).toBe("≈ 0.19 l");
  });

  it("writes the recipes' spoons as tbsp and tsp", () => {
    expect(readEn(7.5, "ml", "tbsp")).toBe("½ tbsp");
    expect(readEn(22.5, "ml", "tbsp")).toBe("1 ½ tbsp");
    expect(readEn(45, "ml", "tsp")).toBe("9 tsp");
  });

  it("tops a cup up with spoons — “¾ US cup + 2 tbsp”", () => {
    const c = convert(207.01, "ml", "us-cup", {}, en);
    expect(read(c)).toBe("¾ US cup + 2 tbsp");
    expect(c.ok && c.parts).toEqual([
      { qty: "¾", unit: "US cup" },
      { qty: "2", unit: "tbsp" },
    ]);
    expect(readEn(49.29, "ml", "us-cup")).toBe("3 tbsp + 1 tsp");
  });

  it("keeps a measure singular up to one, a fraction included, and plural past it", () => {
    expect(readEn(80, "ml", "us-cup")).toBe("⅓ US cup");
    expect(readEn(236.6, "ml", "us-cup")).toBe("1 US cup");
    expect(readEn(500, "ml", "metric-cup")).toBe("2 metric cups");
    expect(readEn(354.9, "ml", "us-cup")).toBe("1 ½ US cups");
    expect(readEn(250, "ml", "yogurt-pot")).toBe("≈ 2 yogurt pots");
    expect(readEn(1, "uk-pint", "us-pint")).toBe("≈ 1 ¼ US pints");
  });

  it("writes a pound and its ounces side by side — “1 lb 2 oz”", () => {
    expect(readEn(510.3, "g", "lb")).toBe("1 lb 2 oz");
    expect(readEn(907.18, "g", "lb")).toBe("2 lb");
    expect(readEn(200, "g", "lb")).toBe("0.441 lb");
  });

  it("reads the oven: a convection oven takes 20 °C off, a French thermostat reads in full", () => {
    expect(readEn(350, "fahrenheit", "celsius", { fan: true })).toBe("≈ 155 °C");
    expect(readEn(180, "celsius", "fahrenheit", { fan: true })).toBe("320 °F");
    expect(readEn(180, "celsius", "thermostat")).toBe("thermostat 6");
    expect(readEn(195, "celsius", "thermostat")).toBe("thermostat 6–7");
    expect(readEn(350, "fahrenheit", "gas-mark")).toBe("gas mark 4");
    expect(readEn(0, "fahrenheit", "celsius")).toBe("≈ −20 °C");
  });

  it("takes a foodstuff's own measures as the pantry wrote them", () => {
    expect(readEn(200, "g", "large", { food: enEgg })).toBe("≈ 3 large eggs");
    expect(readEn(1, "large", "g", { food: enEgg })).toBe("≈ 68 g");
  });

  it("files the units under English headings", () => {
    expect(
      groupUnits(["g", "tbsp", "bowl", "us-cup", "uk-pint", "au-tbsp", "celsius"], en),
    ).toEqual([
      ["Metric", ["g"]],
      ["Spoons", ["tbsp"]],
      ["Old household measures", ["bowl"]],
      ["United States", ["us-cup"]],
      ["United Kingdom", ["uk-pint"]],
      ["Australia", ["au-tbsp"]],
      ["Oven", ["celsius"]],
    ]);
    expect(measureGroups(en)[0]).toEqual(["metric", "Metric"]);
  });

  it("names and labels each unit", () => {
    expect(measureName("us-tbsp", en)).toBe("US tablespoon");
    expect(measureName("thermostat", en)).toBe("French thermostat");
    expect(measureLabel("teacup", 2, en)).toBe("teacups");
    expect(measureLabel("us-cup", 0.75, en)).toBe("US cup");
    expect(measureLabel("tbsp", 3, en)).toBe("tbsp");
    expect(resolveUnit("water-glass", undefined, en)?.label).toEqual([
      "large glass",
      "large glasses",
    ]);
  });

  it("reads a decimal point or a decimal comma, and a comma that groups thousands", () => {
    expect(parseQty("1.5", en)).toBe(1.5);
    expect(parseQty("1,5", en)).toBe(1.5);
    expect(parseQty("1,500", en)).toBe(1500);
    expect(parseQty("1,250.5", en)).toBe(1250.5);
    expect(parseQty("12,345,678", en)).toBe(12345678);
    expect(parseQty("1 000", en)).toBe(1000);
    expect(parseQty("1 ½", en)).toBe(1.5);
    expect(parseQty("3/4", en)).toBe(0.75);
    // a comma that groups nothing is a decimal comma
    expect(parseQty("0,500", en)).toBe(0.5);
    expect(parseQty("1,5000", en)).toBe(1.5);
    expect(parseQty("1,500,5", en)).toBeUndefined();
  });

  it("writes a typed quantity back with the page's decimal mark", () => {
    expect(writeQty("1,5", en)).toBe("1.5");
    expect(writeQty("1,500", en)).toBe("1,500");
    expect(writeQty("1 ½", en)).toBe("1 ½");
  });
});

describe("in French, as before", () => {
  it("never takes a comma for a thousands separator", () => {
    expect(parseQty("1,500")).toBe(1.5);
    expect(writeQty(" 1.5 ")).toBe("1,5");
  });

  it("keeps the old French table and headings for the callers not migrated yet", () => {
    expect(MEASURE_UNITS["us-cup"].label).toEqual(["cup US", "cups US"]);
    expect(MEASURE_UNITS.tbsp.name).toBe("cuillère à soupe");
    expect(MEASURE_GROUPS.map(([, h]) => h)).toEqual(groupHeadingsFr);
    expect(measureLabel("teacup", 1.5)).toBe("tasse à thé");
    expect(measureLabel("teacup", 2)).toBe("tasses à thé");
  });
});

const groupHeadingsFr = [
  "Métrique",
  "Cuillères",
  "Mesures d'autrefois",
  "États-Unis",
  "Royaume-Uni",
  "Australie",
  "Four",
];

describe("in the pseudo-locale", () => {
  it("mirrors the units' words and keeps French numbers", () => {
    const c = convert(1.5, "l", "cl", {}, grammarOf(PSEUDO));
    expect(c.ok && c.parts[0].qty).toBe("150");
    const tea = convert(300, "ml", "teacup", {}, grammarOf(PSEUDO));
    expect(tea.ok && isPseudo(tea.parts[0].unit)).toBe(true);
    expect(isPseudo(groupUnits(["g"], grammarOf(PSEUDO))[0][0])).toBe(true);
  });
});
