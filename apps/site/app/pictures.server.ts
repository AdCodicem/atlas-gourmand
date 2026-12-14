import { readdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";

/*
 * The content's pictures that no page shows, taken out of the built site. The content finds its
 * pictures with one glob (`responsiveImage`), so the build emits every one of them — the
 * encyclopedia's plates, the sketches of recipes the site doesn't publish — and React Router moves
 * them from the server's build into `assets/`. What a page shows is named by its HTML and its
 * `.data`; a picture nothing built names (no page, no data, no script, no stylesheet) is removed,
 * so the site serves what it publishes and nothing more. Run in Node by `react-router.config.ts`
 * once every page is rendered; never in the browser.
 */

/** A picture, as Vite emits it into `assets/`. */
export const PICTURE = /\.(jpe?g|png|webp|avif|gif|svg)$/i;

/** What may name a picture: every built file that is text. */
const TEXT = /\.(html|data|js|css|json|webmanifest|xml|txt|svg)$/i;

/** Removes from `dir/assets` (the built site's) every picture no built file names; returns them. */
export async function prunePictures(dir: string): Promise<string[]> {
  const pictures = (await readdir(join(dir, "assets"))).filter((f) => PICTURE.test(f));
  const texts = (await readdir(dir, { recursive: true })).filter((f) => TEXT.test(f));
  const named = (await Promise.all(texts.map((f) => readFile(join(dir, f), "utf8")))).join("\n");
  const unshown = pictures.filter((picture) => !named.includes(picture));
  await Promise.all(unshown.map((picture) => rm(join(dir, "assets", picture))));
  return unshown;
}
