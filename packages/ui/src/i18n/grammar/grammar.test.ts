import { describe, expect, it } from "vitest";
import { PSEUDO, pseudoWords } from "../pseudo";
import { grammarOf } from ".";

const fr = grammarOf("fr");
const en = grammarOf("en");
const pseudo = grammarOf(PSEUDO);

describe("grammarOf", () => {
  it("speaks French by default, the journal's language", () => {
    expect(grammarOf()).toBe(fr);
    expect(fr.intl).toBe("fr-FR");
    expect(en.intl).toBe("en-US");
  });
});

describe("of — a foodstuff after a quantity", () => {
  it("elides « de » in French before a vowel", () => {
    expect(fr.of("farine de blé")).toBe("de farine de blé");
    expect(fr.of("œuf")).toBe("d'œuf");
    expect(fr.of("Emmental")).toBe("d'Emmental");
    expect(fr.of("échalote")).toBe("d'échalote");
  });

  it("elides before a mute h, never before an aspirated h nor a y", () => {
    expect(fr.of("huile d'olive")).toBe("d'huile d'olive");
    expect(fr.of("herbes de Provence")).toBe("d'herbes de Provence");
    expect(fr.of("hibiscus séché")).toBe("d'hibiscus séché");
    expect(fr.of("haricots rouges")).toBe("de haricots rouges");
    expect(fr.of("hareng fumé")).toBe("de hareng fumé");
    expect(fr.of("yaourt")).toBe("de yaourt");
  });

  it("writes “of” in English, whatever the noun", () => {
    expect(en.of("wheat flour")).toBe("of wheat flour");
    expect(en.of("olive oil")).toBe("of olive oil");
    expect(en.of("herbs")).toBe("of herbs");
  });

  it("is mirrored in the pseudo-locale, its elision French", () => {
    expect(pseudo.of("huile")).toBe(pseudoWords("d'huile"));
    expect(pseudo.of("farine")).not.toMatch(/[a-z]{2}/);
  });
});

describe("elides — an article or a preposition before a name", () => {
  it("elides in French before a vowel or a mute h, never before an aspirated h", () => {
    expect(fr.elides("Ossobuco")).toBe(true);
    expect(fr.elides("Émincé zurichois")).toBe(true);
    expect(fr.elides("huile d'olive")).toBe(true);
    expect(fr.elides("Phở bò")).toBe(false);
    expect(fr.elides("Hamburger")).toBe(false);
    expect(fr.elides("Yakitori")).toBe(false);
  });

  it("never elides in English", () => {
    expect(en.elides("Ossobuco")).toBe(false);
    expect(en.elides("Phở bò")).toBe(false);
  });

  it("elides as French in the pseudo-locale", () => {
    expect(pseudo.elides("Ossobuco")).toBe(true);
    expect(pseudo.elides("Phở bò")).toBe(false);
  });
});

describe("article — the definite article's form before a name", () => {
  it("follows the name's gender in French: « du phở », « de la flamiche »", () => {
    expect(fr.article("phở", "m")).toBe("plain");
    expect(fr.article("Flamiche au maroilles", "f")).toBe("feminine");
    expect(fr.article("Hamburger", "m")).toBe("plain");
    expect(fr.article("Harira", "f")).toBe("feminine");
  });

  it("elides in French before a vowel or a mute h, whatever the gender", () => {
    expect(fr.article("Ossobuco", "m")).toBe("elided");
    expect(fr.article("Omelette", "f")).toBe("elided");
    expect(fr.article("huile pimentée", "f")).toBe("elided");
  });

  it("has one form in English", () => {
    expect(en.article("Flamiche au maroilles", "f")).toBe("plain");
    expect(en.article("Ossobuco", "m")).toBe("plain");
    expect(en.article("Phở bò", "m")).toBe("plain");
  });

  it("follows French in the pseudo-locale", () => {
    expect(pseudo.article("Flamiche", "f")).toBe("feminine");
    expect(pseudo.article("Ossobuco", "f")).toBe("elided");
  });
});

describe("isPluralMeasure — a unit after an amount", () => {
  it("starts the plural at two in French, like any count", () => {
    expect(fr.isPluralMeasure(0)).toBe(false);
    expect(fr.isPluralMeasure(0.75)).toBe(false);
    expect(fr.isPluralMeasure(1.5)).toBe(false);
    expect(fr.isPluralMeasure(2)).toBe(true);
  });

  it("keeps a fraction under one singular in English, the plural past one", () => {
    expect(en.isPluralMeasure(0.75)).toBe(false);
    expect(en.isPluralMeasure(1)).toBe(false);
    expect(en.isPluralMeasure(1.5)).toBe(true);
    expect(en.isPluralMeasure(2)).toBe(true);
    expect(en.isPluralMeasure(0)).toBe(true);
  });

  it("follows the French rule in the pseudo-locale", () => {
    expect(pseudo.isPluralMeasure(1.5)).toBe(false);
    expect(pseudo.isPluralMeasure(2)).toBe(true);
  });
});

describe("the rules already there", () => {
  it("write a decimal with each language's mark", () => {
    expect(fr.decimal(1.25, 2)).toBe("1,25");
    expect(en.decimal(1.25, 2)).toBe("1.25");
  });

  it("read a list as a sentence", () => {
    expect(fr.list(["sel", "poivre", "huile"])).toBe("sel, poivre et huile");
    expect(en.list(["salt", "pepper", "oil"])).toBe("salt, pepper, and oil");
    expect(en.list(["salt", "pepper"])).toBe("salt and pepper");
  });
  it("read a list after a negation", () => {
    expect(fr.norList(["ail", "oignon"])).toBe("ail ni oignon");
    expect(fr.norList(["viande rouge", "porc", "alcool"])).toBe("viande rouge, ni porc, ni alcool");
    expect(en.norList(["garlic", "onion"])).toBe("garlic or onion");
    expect(en.norList(["red meat", "pork", "alcohol"])).toBe("red meat, pork, or alcohol");
  });

  it("agree a unit and a name to the count", () => {
    expect(fr.unitLabel("bunch", 2)).toBe("bottes");
    expect(en.unitLabel("bunch", 2)).toBe("bunches");
    expect(fr.pluralName("citron vert", 2)).toBe("citrons verts");
    expect(en.pluralName("lime", 2)).toBe("limes");
  });
});

describe("English agreement", () => {
  const en = grammarOf("en");
  it("keeps a part of one singular, and more than one plural", () => {
    expect(en.pluralName("lime", 0.5)).toBe("lime");
    expect(en.pluralName("lime", 1.5)).toBe("limes");
    expect(en.unitLabel("bunch", 0.75)).toBe("bunch");
    expect(en.pluralName("lime", 0)).toBe("limes");
  });
  it("leaves a name already in the plural as it is", () => {
    expect(en.pluralName("chickpeas", 3)).toBe("chickpeas");
    expect(en.pluralName("bean sprouts", 3)).toBe("bean sprouts");
    expect(en.pluralName("glass", 2)).toBe("glasses");
    expect(en.pluralName("hibiscus", 2)).toBe("hibiscuses");
  });
});

describe("the pseudo-locale's list", () => {
  it("mirrors its joining word", () => {
    expect(grammarOf(PSEUDO).list(["a", "b", "c"])).toBe(`a, b ${pseudoWords("et")} c`);
  });
});
