import { describe, expect, it } from "vitest";
import { PSEUDO } from "../../i18n/pseudo";
import { COUNTRY_NAMES_EN } from "./country-names.generated";
import {
  CONTINENT_IDS,
  continentLabel,
  countryLabel,
  lookupCountryCode,
  registerWorldMap,
  type WorldCountry,
} from "./geo";
import outlines from "./world-map.json";

const WORLD_COUNTRIES = outlines as unknown as Record<string, WorldCountry>;

/*
 * The registry is filled halfway through on purpose: the first tests run as an app that never
 * imported `@atlas-gourmand/ui/world-map` (vitest gives each file its own modules).
 */

describe("countryLabel without the outlines", () => {
  it("names a country in English all the same", () => {
    expect(countryLabel("ma", "en")).toBe("Morocco");
    expect(countryLabel("VN", "en")).toBe("Vietnam");
  });

  it("falls back on the code in French, whose names come with the outlines", () => {
    expect(countryLabel("ma")).toBe("ma");
  });
});

describe("countryLabel", () => {
  it("names a country in the reading language, French by default", () => {
    registerWorldMap(WORLD_COUNTRIES);
    expect(countryLabel("ma")).toBe("Maroc");
    expect(countryLabel("MA", "fr")).toBe("Maroc");
    expect(countryLabel("ma", "en")).toBe("Morocco");
    expect(countryLabel("mx", "en")).toBe("Mexico");
    // Natural Earth's French stays as it was — the journal passes its own « Việt Nam » first.
    expect(countryLabel("vn")).toBe("Viêt Nam");
  });

  it("reads French in the pseudo-locale", () => {
    expect(countryLabel("ma", PSEUDO)).toBe("Maroc");
  });

  it("writes names a sentence would, not CLDR's picker labels", () => {
    expect(countryLabel("cd", "en")).toBe("Democratic Republic of the Congo");
    expect(countryLabel("hk", "en")).toBe("Hong Kong");
    expect(countryLabel("ba", "en")).toBe("Bosnia and Herzegovina");
  });

  it("knows every country of the map, and keeps the code for one it doesn't", () => {
    const iso = Object.keys(WORLD_COUNTRIES).filter((cc) => /^[a-z]{2}$/.test(cc));
    for (const cc of iso) expect(COUNTRY_NAMES_EN[cc], cc).toBeTruthy();
    // The map's few territories without an ISO code keep Natural Earth's English name.
    expect(countryLabel("x-somaliland", "en")).toBe("Somaliland");
    expect(countryLabel("xa", "en")).toBe("xa");
  });

  it("finds a country back from its English name", () => {
    expect(lookupCountryCode(countryLabel("cd", "en"))).toBe("cd");
  });
});

describe("continentLabel", () => {
  it("names a continent in the reading language, French by default", () => {
    expect(continentLabel("asia")).toBe("Asie");
    expect(continentLabel("americas", "en")).toBe("Americas");
  });

  it("names every continent in every language", () => {
    for (const id of CONTINENT_IDS) {
      expect(continentLabel(id)).not.toBe(`geo.continents.${id}`);
      expect(continentLabel(id, "en")).not.toBe(`geo.continents.${id}`);
    }
  });
});
