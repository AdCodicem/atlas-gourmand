// Generates the site's icons into public/ from the journal's two drawings of its mark:
// - the reduced mark (packages/ui, core/brandMark.json — BrandMark's own data), read from 16 to
//   64 px: favicon.svg and favicon.ico (16, 32, 48), on a rounded tile of page paper;
// - the full logo (brand/logo.svg), read from 96 px up: apple-touch-icon.png (180, a full square:
//   iOS rounds its own corners), icon-192.png and icon-512.png (the manifest's `any`, a rounded
//   tile), icon-maskable-512.png (a full square, the drawing inside the 80 % safe circle).
// Usage: pnpm --filter atlas-gourmand-site exec node scripts/generate-icons.mjs
// (Playwright's Chromium once per Playwright version:
// pnpm --filter atlas-gourmand-site exec playwright install chromium)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "../public");
const PAPER = "#f5eedd"; // --paper-1, the page
const INK = "#2b2620"; // --ink-900
const ACCENT = "#a64734"; // --visa-red

const mark = JSON.parse(
  readFileSync(
    new URL("./components/core/brandMark.json", import.meta.resolve("@atlas-gourmand/ui")),
    "utf8",
  ),
);
const logo = readFileSync(join(here, "../brand/logo.svg"), "utf8");

/** A drawing's viewBox and inner markup, to nest it in a tile. */
function parts(svg) {
  const viewBox = svg.match(/viewBox="([^"]+)"/)[1];
  const body = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();
  return { viewBox, body };
}

const reduced = {
  viewBox: mark.viewBox,
  body:
    `<path fill="${INK}" fill-rule="evenodd" d="${mark.ink}"/>` +
    `<path fill="${ACCENT}" d="${mark.accent}"/>`,
};
const full = parts(logo);

/** The drawing on a 64 grid: `inset` units of paper around it, the tile rounded by `radius`. */
function tile({ viewBox, body }, { inset, radius }) {
  const size = 64 - 2 * inset;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">`,
    `<rect width="64" height="64"${radius ? ` rx="${radius}"` : ""} fill="${PAPER}"/>`,
    `<svg x="${inset}" y="${inset}" width="${size}" height="${size}" viewBox="${viewBox}">${body}</svg>`,
    `</svg>`,
  ].join("");
}

const favicon = tile(reduced, { inset: 3, radius: 12 });

/** An ICO holding PNG images (Windows Vista onward, every browser). */
function ico(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size % 256, entry);
    header.writeUInt8(size % 256, entry + 1);
    header.writeUInt16LE(1, entry + 4); // color planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map(({ data }) => data)]);
}

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

/** The SVG rasterized by Chromium at `size` px, transparent outside the tile. */
async function png(svg, size) {
  await page.setViewportSize({ width: size, height: size });
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  await page.setContent(
    `<style>*{margin:0}img{display:block}</style><img src="${src}" width="${size}" height="${size}">`,
  );
  const img = page.locator("img");
  await img.evaluate((el) => el.decode());
  return img.screenshot({ omitBackground: true });
}

writeFileSync(join(out, "favicon.svg"), `${favicon}\n`);
const small = [];
for (const size of [16, 32, 48]) small.push({ size, data: await png(favicon, size) });
writeFileSync(join(out, "favicon.ico"), ico(small));
writeFileSync(
  join(out, "apple-touch-icon.png"),
  await png(tile(full, { inset: 6, radius: 0 }), 180),
);
writeFileSync(join(out, "icon-192.png"), await png(tile(full, { inset: 3, radius: 12 }), 192));
writeFileSync(join(out, "icon-512.png"), await png(tile(full, { inset: 3, radius: 12 }), 512));
// The drawing reaches its frame's edges at north, east, south and west: inside the safe circle
// (radius 40 % of the side) it can span 80 % of it.
writeFileSync(
  join(out, "icon-maskable-512.png"),
  await png(tile(full, { inset: 6.4, radius: 0 }), 512),
);

await browser.close();
