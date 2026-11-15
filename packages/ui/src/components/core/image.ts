/**
 * An image as a component takes it: a URL, or a URL with its intrinsic size. The size is what
 * lets the browser keep the picture's room before it arrives — without it the page shifts when
 * it lands (Core Web Vitals' CLS).
 */
export type ImageSource = string | { src: string; width?: number; height?: number };

export interface ImageLoading {
  /**
   * The page's main picture (its LCP): fetched at once, ahead of the rest. Every other picture
   * waits until it nears the screen. One per page at most.
   */
  priority?: boolean;
}

/** The URL of an `ImageSource`. */
export const imageSrc = (image: ImageSource): string =>
  typeof image === "string" ? image : image.src;

/**
 * The `<img>` attributes of an `ImageSource`: its URL, its size when known, lazy loading unless
 * it is the page's main picture, and decoding off the main thread. React 18 doesn't know
 * `fetchPriority` yet, so it is written lowercase, as the HTML attribute.
 */
export function imageAttrs(image: ImageSource, { priority }: ImageLoading = {}) {
  const { src, width, height } = typeof image === "string" ? { src: image } : image;
  return {
    src,
    ...(width ? { width } : null),
    ...(height ? { height } : null),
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
