/*
 * A picture of the mockup with its smaller widths: `finalize` (/generate-images) writes
 * `<name>-480.jpg`, `<name>-800.jpg`, `<name>-1200.jpg` beside `<name>.jpg`, and this gathers them
 * into a `srcSet`, so the browser draws a thumbnail from a file near its size — shrunk four times
 * by the browser instead, thin ink lines break into dashes.
 */

/** Every picture under `assets/`, by its path from this folder — Vite hands back their URLs. */
const FILES = import.meta.glob<string>("../assets/**/*.{jpg,png}", {
  eager: true,
  import: "default",
});

/** A picture by its path under `assets/` and its full size, with whatever smaller widths exist. */
export function responsiveImage(
  path: string,
  width: number,
  height: number,
): { src: string; width: number; height: number; srcSet: string } {
  const src = FILES[`../assets/${path}`];
  if (!src) throw new Error(`responsiveImage: no picture at assets/${path}`);
  const dot = path.lastIndexOf(".");
  const stem = `../assets/${path.slice(0, dot)}-`;
  const ext = path.slice(dot);
  const smaller = Object.entries(FILES)
    .flatMap(([key, url]) => {
      if (!key.startsWith(stem) || !key.endsWith(ext)) return [];
      const w = key.slice(stem.length, key.length - ext.length);
      return /^\d+$/.test(w) ? [{ w: Number(w), url }] : [];
    })
    .sort((a, b) => a.w - b.w);
  const srcSet = [...smaller.map((s) => `${s.url} ${s.w}w`), `${src} ${width}w`].join(", ");
  return { src, width, height, srcSet };
}
