/**
 * « Affichage accessible » — the four display settings a reader can turn on, each written as an
 * attribute on the root element that the tokens (`@atlas-gourmand/tokens/accessible.css`) and
 * the components read. Each one also follows the system's own preference without any script:
 * the attribute only adds to it, it never takes a system preference away.
 */
export interface DisplayPrefs {
  /** Darker inks, lighter kraft, a thicker focus ring — text at 7:1. Follows `prefers-contrast: more`. */
  highContrast: boolean;
  /** No crumples, folds, yellowing nor tilt: what is pasted lies straight. Follows `prefers-contrast: more`. */
  plainPaper: boolean;
  /** No animation, no slide, no smooth scroll. Follows `prefers-reduced-motion: reduce`. */
  reducedMotion: boolean;
  /** The handwriting that carries meaning is written in the body face. No system preference. */
  readableHand: boolean;
}

/** The attribute and value each setting writes on the root element. */
export const DISPLAY_ATTRIBUTES: Record<keyof DisplayPrefs, readonly [string, string]> = {
  highContrast: ["data-contrast", "more"],
  plainPaper: ["data-textures", "off"],
  reducedMotion: ["data-motion", "reduce"],
  readableHand: ["data-hand", "off"],
};

/** All four off: the journal as drawn. */
export const DEFAULT_DISPLAY: DisplayPrefs = {
  highContrast: false,
  plainPaper: false,
  reducedMotion: false,
  readableHand: false,
};

/** Writes the settings on the root element (`<html>` by default); an unset one is removed. */
export function applyDisplayPrefs(prefs: Partial<DisplayPrefs>, root?: HTMLElement): void {
  const el = root ?? (typeof document === "undefined" ? undefined : document.documentElement);
  if (!el) return;
  for (const key of Object.keys(DISPLAY_ATTRIBUTES) as Array<keyof DisplayPrefs>) {
    const [attr, value] = DISPLAY_ATTRIBUTES[key];
    if (prefs[key]) el.setAttribute(attr, value);
    else el.removeAttribute(attr);
  }
}

/** Reads the settings written on the root element — what a page finds when it opens. */
export function readDisplayPrefs(root?: HTMLElement): DisplayPrefs {
  const el = root ?? (typeof document === "undefined" ? undefined : document.documentElement);
  const out = { ...DEFAULT_DISPLAY };
  if (!el) return out;
  for (const key of Object.keys(DISPLAY_ATTRIBUTES) as Array<keyof DisplayPrefs>) {
    const [attr, value] = DISPLAY_ATTRIBUTES[key];
    out[key] = el.getAttribute(attr) === value;
  }
  return out;
}

/** True when the four are on — what the header's switch shows. */
export function isFullyAccessible(prefs: DisplayPrefs): boolean {
  return (Object.keys(DISPLAY_ATTRIBUTES) as Array<keyof DisplayPrefs>).every((k) => prefs[k]);
}

/**
 * Whether motion should be left out: the system asks for it, or the reader turned on
 * « Mouvement réduit ». Scripts that move things (a smooth scroll, a FLIP) ask this, never
 * `matchMedia` alone, so the setting reaches them too.
 */
export function prefersReducedMotion(): boolean {
  if (typeof document !== "undefined") {
    const [attr, value] = DISPLAY_ATTRIBUTES.reducedMotion;
    if (document.documentElement.getAttribute(attr) === value) return true;
  }
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The tilt of an object pasted into the journal, as a CSS `rotate()`: scaled by `--tilt-scale`,
 * which « Matières retirées » sets to 0 so everything pasted lies straight. Internal.
 */
export function tiltRotate(deg: number): string {
  return `rotate(calc(${deg}deg * var(--tilt-scale, 1)))`;
}
