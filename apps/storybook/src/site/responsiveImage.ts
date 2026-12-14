import { pictureFinder } from "@atlas-gourmand/site/content";

/**
 * A picture of the mockup's own — a luggage label — by its path under `assets/` and its full
 * size, with the smaller widths `finalize` (/generate-images) wrote beside it. The content's
 * pictures are `@atlas-gourmand/site`'s.
 */
export const responsiveImage = pictureFinder(
  import.meta.glob<string>("../assets/labels/*.png", { eager: true, import: "default" }),
  "../assets/",
);
