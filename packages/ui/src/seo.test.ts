import { describe, expect, it } from "vitest";
import { DEMO_PANTRY, type IngredientGroup, type Pantry } from "./components/recipe/scaling";
import {
  breadcrumbJsonLd,
  ingredientLines,
  isoDuration,
  itemListJsonLd,
  recipeJsonLd,
  serializeJsonLd,
  websiteJsonLd,
} from "./seo";
import { grammarOf } from "./i18n/grammar";

describe("isoDuration", () => {
  it("writes minutes as ISO 8601", () => {
    expect(isoDuration(20)).toBe("PT20M");
    expect(isoDuration(60)).toBe("PT1H");
    expect(isoDuration(90)).toBe("PT1H30M");
    expect(isoDuration(0)).toBe("PT0M");
  });
});

describe("ingredientLines", () => {
  const groups: IngredientGroup[] = [
    {
      id: "broth",
      title: "Pour le bouillon",
      items: [
        { ref: "marrow-bone", qty: 1.5, unit: "kg" },
        { ref: "lime", name: "citron vert", qty: 1 },
        {
          ref: "beef-short-rib",
          qty: 300,
          unit: "g",
          alternatives: [{ ref: "marrow-bone", sense: "choice" }],
        },
        { ref: "star-anise", name: "anis étoilé", qty: 1, optional: true, defaultIncluded: false },
      ],
    },
  ];

  it("writes the journal's recipe, quantity first, scaled and agreed", () => {
    expect(ingredientLines(groups, { pantry: DEMO_PANTRY, servings: 8, baseServings: 4 })).toEqual([
      "3 kg os à moelle",
      "2 citrons verts",
      "600 g plat de côte de bœuf",
    ]);
  });

  it("writes them in the page's language, by its grammar", () => {
    const pantry: Pantry = {
      "marrow-bone": { name: "marrow bones", aisle: "meat" },
      lime: { name: "lime", aisle: "produce" },
      "beef-short-rib": { name: "beef short rib", aisle: "meat" },
      "star-anise": { name: "star anise", aisle: "spices", whole: true },
    };
    // The same recipe, its names left to the English pantry.
    const english: IngredientGroup[] = [
      {
        id: "broth",
        title: "For the broth",
        items: [
          { ref: "marrow-bone", qty: 1.5, unit: "kg" },
          { ref: "lime", qty: 1 },
          {
            ref: "beef-short-rib",
            qty: 300,
            unit: "g",
            alternatives: [{ ref: "marrow-bone", sense: "choice" }],
          },
          { ref: "star-anise", qty: 1, optional: true, defaultIncluded: false },
        ],
      },
    ];
    expect(ingredientLines(english, { pantry, servings: 4 }, grammarOf("en"))).toEqual([
      "1.5 kg marrow bones",
      "1 lime",
      "300 g beef short rib",
    ]);
    expect(
      ingredientLines(english, { pantry, servings: 8, baseServings: 4 }, grammarOf("en")),
    ).toEqual(["3 kg marrow bones", "2 limes", "600 g beef short rib"]);
  });
});

describe("recipeJsonLd", () => {
  const recipe = recipeJsonLd({
    url: "https://example.com/fr/recettes/pho-bo",
    name: "Phở bò",
    inLanguage: "fr",
    description: "Soupe de bœuf, bouillon d'épices du petit matin",
    images: ["https://example.com/pho-bo.jpg"],
    prepMinutes: 30,
    cookMinutes: 360,
    servings: 4,
    ingredients: ["1,5 kg os à moelle"],
    steps: [{ name: "Le bouillon", text: "Blanchir les os." }, { text: "Servir." }],
    cuisine: "vietnamienne",
    keywords: ["soupe", "bœuf"],
    diets: ["GlutenFreeDiet"],
  });

  it("follows schema.org's Recipe", () => {
    expect(recipe).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Recipe",
      "@id": "https://example.com/fr/recettes/pho-bo#recipe",
      prepTime: "PT30M",
      cookTime: "PT6H",
      totalTime: "PT6H30M",
      recipeYield: "4",
      keywords: "soupe, bœuf",
      suitableForDiet: ["https://schema.org/GlutenFreeDiet"],
      recipeInstructions: [
        { "@type": "HowToStep", name: "Le bouillon", text: "Blanchir les os." },
        { "@type": "HowToStep", text: "Servir." },
      ],
    });
  });

  it("leaves out what the page doesn't say", () => {
    const bare = recipeJsonLd({
      url: "https://example.com/r",
      name: "Recaíto",
      inLanguage: "fr",
      servings: 4,
      ingredients: [],
      steps: [],
    });
    expect(bare).not.toHaveProperty("image");
    expect(bare).not.toHaveProperty("totalTime");
    expect(bare).not.toHaveProperty("suitableForDiet");
    expect(bare.recipeInstructions).toEqual([]);
  });

  it("speaks the language of its grammar unless the page names one", () => {
    const base = { url: "https://example.com/en/recipes/pho-bo", name: "Phở bò", servings: 4 };
    const page = { ...base, ingredients: ["2 limes"], steps: [] };
    expect(recipeJsonLd(page, grammarOf("en")).inLanguage).toBe("en");
    expect(recipeJsonLd(page).inLanguage).toBe("fr");
    expect(recipeJsonLd({ ...page, inLanguage: "en-GB" }, grammarOf("en")).inLanguage).toBe(
      "en-GB",
    );
  });
});

describe("lists and the site", () => {
  it("numbers a trail from 1", () => {
    expect(
      breadcrumbJsonLd([
        { name: "Asie du Sud-Est", url: "https://example.com/a" },
        { name: "Phở bò", url: "https://example.com/b" },
      ]).itemListElement,
    ).toEqual([
      { "@type": "ListItem", position: 1, name: "Asie du Sud-Est", item: "https://example.com/a" },
      { "@type": "ListItem", position: 2, name: "Phở bò", item: "https://example.com/b" },
    ]);
  });

  it("writes a summary list of pages", () => {
    const list = itemListJsonLd([
      { url: "https://example.com/a" },
      { url: "https://example.com/b" },
    ]);
    expect(list).toMatchObject({ "@type": "ItemList", numberOfItems: 2 });
    expect(list.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, url: "https://example.com/a" },
      { "@type": "ListItem", position: 2, url: "https://example.com/b" },
    ]);
  });

  it("names the site, with no search action", () => {
    const site = websiteJsonLd({
      name: "Atlas Gourmand",
      url: "https://example.com/fr/",
      inLanguage: "fr",
    });
    expect(site).toEqual({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Atlas Gourmand",
      url: "https://example.com/fr/",
      inLanguage: "fr",
    });
  });
});

describe("serializeJsonLd", () => {
  it("can't close the script it is written into", () => {
    const text = serializeJsonLd({ "@type": "Thing", name: "</script><b>&" });
    expect(text).not.toContain("</script>");
    expect(JSON.parse(text)).toEqual({ "@type": "Thing", name: "</script><b>&" });
  });
});
