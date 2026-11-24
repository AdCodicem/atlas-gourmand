/**
 * An image as a component takes it: a URL, or a URL with its intrinsic size. The size is what
 * lets the browser keep the picture's room before it arrives — without it the page shifts when
 * it lands (Core Web Vitals' CLS). `srcSet` offers the same picture at smaller widths
 * (`"a-480.jpg 480w, a-800.jpg 800w, a.jpg 1600w"`): the browser takes the one nearest the size it
 * draws, which also keeps thin lines whole — a picture shrunk four times by the browser breaks
 * them into dashes. `sizes` says how wide it is drawn; without it, see `imageAttrs`.
 */
export type ImageSource =
  string | { src: string; width?: number; height?: number; srcSet?: string; sizes?: string };

export interface ImageLoading {
  /**
   * The page's main picture (its LCP): fetched at once, ahead of the rest. Every other picture
   * waits until it nears the screen. One per page at most.
   */
  priority?: boolean;
  /**
   * The widest the host draws the picture, in CSS px (a `Photo`'s or a `Polaroid`'s `width`): the
   * `sizes` of a picture with a `srcSet` then follows it, priority or not.
   */
  drawnWidth?: number;
}

/** The URL of an `ImageSource`. */
export const imageSrc = (image: ImageSource): string =>
  typeof image === "string" ? image : image.src;

/** How wide a picture with a `srcSet` is drawn when its source doesn't say: a lazy picture lets
 * the browser measure it (`auto`, where supported), else a thumbnail's width; the page's main
 * picture, fetched before layout, can't be measured. */
export const DEFAULT_SIZES = { lazy: "auto, (max-width: 480px) 100vw, 480px", priority: "100vw" };

/**
 * The `<img>` attributes of an `ImageSource`: its URL, its size when known, its smaller widths
 * (`srcSet`, with `sizes`), lazy loading unless it is the page's main picture, and decoding off
 * the main thread. React 18 doesn't know `fetchPriority` yet, so it is written lowercase, as
 * the HTML attribute.
 */
export function imageAttrs(image: ImageSource, { priority, drawnWidth }: ImageLoading = {}) {
  const { src, width, height, srcSet, sizes } =
    typeof image === "string" ? ({ src: image } as Exclude<ImageSource, string>) : image;
  return {
    src,
    ...(width ? { width } : null),
    ...(height ? { height } : null),
    ...(srcSet
      ? {
          srcSet,
          sizes:
            sizes ??
            (drawnWidth
              ? `(max-width: ${drawnWidth}px) 100vw, ${drawnWidth}px`
              : priority
                ? DEFAULT_SIZES.priority
                : DEFAULT_SIZES.lazy),
        }
      : null),
    loading: priority ? ("eager" as const) : ("lazy" as const),
    decoding: "async" as const,
    ...(priority ? ({ fetchpriority: "high" } as object) : null),
  };
}

/**
 * Warns, in development only, about a picture whose alt the content hasn't written: a thumbnail
 * says what it shows (« bol de phở fumant, herbes à part »), which the dish's name doesn't.
 */
export function warnMissingAlt(component: string, image: ImageSource | undefined, alt?: string) {
  if (import.meta.env?.DEV && image && alt === undefined)
    console.warn(
      `${component}: « ${imageSrc(image)} » has no imageAlt — write what the picture shows; it renders alt="" meanwhile.`,
    );
}
