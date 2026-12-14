/*
 * A picture of the journal with its smaller widths: `finalize` (/generate-images) writes
 * `<name>-480.jpg`, `<name>-800.jpg`, `<name>-1200.jpg` beside `<name>.jpg`, and this gathers them
 * into a `srcSet`, so the browser draws a thumbnail from a file near its size — shrunk four times
 * by the browser instead, thin ink lines break into dashes.
 */

/** A picture with its full size and the smaller widths that exist beside it. */
export interface ResponsiveImage {
  src: string;
  width: number;
  height: number;
  srcSet: string;
}

/**
 * The finder of a folder of pictures: `files` are its pictures by their path from the caller
 * (`import.meta.glob`, Vite handing back their URLs), `root` that folder's path as `files` writes
 * it. The content's pictures are under this package's `assets/`; the mockup finds its own (the
 * luggage labels) the same way.
 */
export function pictureFinder(
  files: Readonly<Record<string, string>>,
  root: string,
): (path: string, width: number, height: number) => ResponsiveImage {
  return (path, width, height) => {
    const src = files[`${root}${path}`];
    if (!src) throw new Error(`responsiveImage: no picture at ${root}${path}`);
    const dot = path.lastIndexOf(".");
    const stem = `${root}${path.slice(0, dot)}-`;
    const ext = path.slice(dot);
    const smaller = Object.entries(files)
      .flatMap(([key, url]) => {
        if (!key.startsWith(stem) || !key.endsWith(ext)) return [];
        const w = key.slice(stem.length, key.length - ext.length);
        return /^\d+$/.test(w) ? [{ w: Number(w), url }] : [];
      })
      .sort((a, b) => a.w - b.w);
    const srcSet = [...smaller.map((s) => `${s.url} ${s.w}w`), `${src} ${width}w`].join(", ");
    return { src, width, height, srcSet };
  };
}

/** A picture of the content by its path under `assets/` and its full size, with whatever smaller widths exist. */
export const responsiveImage = pictureFinder(
  import.meta.glob<string>("../assets/**/*.{jpg,png}", { eager: true, import: "default" }),
  "../assets/",
);
