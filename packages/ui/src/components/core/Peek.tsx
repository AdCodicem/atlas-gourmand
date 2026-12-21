import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useBrowserLayoutEffect } from "./useLayoutEffect";
import { createPortal } from "react-dom";
import { jitter } from "../../seed";
import { NativeNameText, shownNativeName, type NativeName } from "./nativeName";
import styles from "./Peek.module.css";
import { Link } from "./link";
import { imageAttrs, type ImageSource } from "./image";
import { tiltRotate } from "../../display";
import { useUiTranslation } from "../../i18n/i18n";

/** What the card previews: it picks the sign beside the word and the wording of the foot link. */
export type PeekKind = "ingredient" | "utensil" | "preparation" | "technique";

/** One line of the card: a printed field name, a handwritten answer. */
export interface PeekRow {
  /** Printed field name, in capitals on the card (« À défaut ») */
  label: string;
  /** Handwritten answer — a few words written for the preview, not a sentence lifted from the page */
  value: ReactNode;
}

/** The card's content and where its full page is — what a host hands over for one word. */
export interface PeekSheet {
  /**
   * "ingredient" (default) | "utensil" | "preparation" | "technique". A preparation — a base
   * recipe another recipe calls for — carries a mortar and pestle in place of the little card,
   * and its foot link reads « Voir la recette » (“See the recipe”). A technique — a gesture of the encyclopedia,
   * a cut or a cooking — carries a knife slicing (Tabler's `slice`).
   */
  kind?: PeekKind;
  /** Header, left: where the card comes out of (« Encyclopédie · herbe », « Carnet · recette de base ») */
  heading: string;
  /** Header, right, written as is (« n° 027 », « Objet n° 017 », « Viêt Nam ») */
  reference?: string;
  /** The thing's name — the reader's (« Coriandre longue », "Culantro") */
  name: string;
  /** BCP 47 language of the name when it isn't the page's (« th-Latn » for « Krok ») */
  lang?: string;
  /** Its own name, in its own language and script, under the name when it differs (« ngò gai ») */
  native?: NativeName;
  /** One or two sentences under the name — the full page's own lede */
  lede?: string;
  /** Thumbnail, shown flat — a URL or `{ src, width, height }`; otherwise the striped « [croquis : …] » placeholder (“[sketch: …]”, `peek.sketch`) */
  image?: ImageSource;
  /** What the thumbnail shows — written by the content (alt="" without it) */
  imageAlt?: string;
  /** Placeholder caption (default = name) */
  imageNote?: string;
  /**
   * A drawing in place of the thumbnail — a cut's `CutGauge`, life size — laid on graph paper
   * in the square frame, cut by its edge rather than shrunk
   */
  visual?: ReactNode;
  /** Lays `visual` across the card's full width, under the header — for a cut longer than the frame */
  visualWide?: boolean;
  /** Two or three answers, a line or two each */
  rows?: PeekRow[];
  /**
   * What the reader must see first — one of their allergens in it: a red line under the header,
   * before anything else on the card
   */
  warning?: string;
  /**
   * Foot link — default « Voir la fiche », « Voir la recette » for a preparation; “See the entry”,
   * “See the recipe” in English (`peek.seeSheet`, `peek.seeRecipe`)
   */
  linkLabel?: string;
  /** Address of the full page */
  href?: string;
  /** Opens the full page (when it isn't a link, or on top of it) */
  onOpen?: () => void;
  /**
   * Seed of the card's tilt — a stable id (the pantry ref, the utensil's or the gesture's id),
   * never a displayed text: when given, it is the only input of the tilt, so the card leans the
   * same way in every language. Default: the name.
   */
  seed?: string;
}

/** The index card on its own, laid on the page — what `Peek` pulls out of a word. */
export interface PeekCardProps extends PeekSheet {
  /** Rotation in degrees (use --tilt-1..3, −3 to 2) — default: drawn from `seed`, else the name */
  tilt?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * A quick look at something that has its own page — an ingredient or a utensil of the
 * encyclopedia, a base recipe of the journal — without leaving the one being read.
 *
 * The word is underlined in dotted ink and followed by a small sign; stopping on it pulls a
 * ruled index card out of the file: where it comes from and its number, a flat thumbnail,
 * the name in its language, the lede, then printed field names answered by hand, and one
 * link to the full page. With a mouse the card opens on hover and a click still goes to the
 * page; with a keyboard it opens on focus and closes on Escape; under a finger the first tap
 * opens the card and its link goes to the page. Only one card is out at a time.
 * @startingPoint section="Core" subtitle="Index card pulled out of a word on hover" viewport="420x460"
 */
export interface PeekProps extends PeekSheet {
  /** The word the card comes out of, as the page writes it — unused by `variant="icon"` */
  children?: ReactNode;
  /** "word" (default): the word and its sign | "icon": the sign alone, at the end of a line */
  variant?: "word" | "icon";
  /** Accessible name of the `icon` trigger — default « Aperçu : {name} », “Preview: {name}” in English (`peek.preview`) */
  label?: string;
  /** Rotation of the card in degrees (use --tilt-1..3, −3 to 2) — default: drawn from `seed`, else the name */
  tilt?: number;
  className?: string;
  style?: CSSProperties;
}

/** Hover long enough to mean it; once a card is out, the next word answers at once. */
const OPEN_DELAY = 320;
const SWITCH_DELAY = 90;
/** Time to carry the pointer from the word onto its card. */
const CLOSE_DELAY = 220;
/** How long after a finger is lifted its focus is still the tap's own, the click to come deciding. */
const TAP_FOCUS_DELAY = 500;
/** Clear space kept between the card and the edge of the screen. */
const EDGE = 6;

/** One card out at a time: the one that opens puts the previous one back. */
let putBack: (() => void) | null = null;

/**
 * The little card (Tabler's notes), the knife slicing (Tabler's slice) and the mortar — drawn
 * on the same grid and pen line.
 */
function Sign({ kind }: { kind: PeekKind }) {
  return (
    <svg className={styles.signIcon} viewBox="0 0 24 24" aria-hidden="true">
      {kind === "technique" ? (
        <path d="M3 19l15 -15l3 3l-6 6l2 2a14 14 0 0 1 -14 4" />
      ) : kind === "preparation" ? (
        <>
          <path d="M3 11h18" />
          <path d="M5 11a7 7 0 0 0 14 0" />
          <path d="M10 17.7 9 21h6l-1-3.3" />
          <rect width="4" height="10" x="14" y="1" rx="2" transform="rotate(35 16 6)" />
        </>
      ) : (
        <>
          <path d="M5 5a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z" />
          <path d="M9 7l6 0" />
          <path d="M9 11l6 0" />
          <path d="M9 15l4 0" />
        </>
      )}
    </svg>
  );
}

// Spans all the way down: the card may come out of a word set in a paragraph.
/** Laid in the top layer, opened and closed by script (Popover API). */
const TOP_LAYER = { popover: "manual" } as const;
/** U+2060: ties the sign to the word before it, so it never starts a line of its own. */
const WORD_JOINER = "\u2060";

export function PeekCard({
  kind = "ingredient",
  heading,
  reference,
  name,
  lang,
  native,
  lede,
  image,
  imageAlt,
  imageNote,
  visual,
  visualWide = false,
  rows = [],
  warning,
  linkLabel,
  href,
  onOpen,
  seed,
  tilt,
  className,
  style,
}: PeekCardProps) {
  const { t } = useUiTranslation();
  const angle = tilt ?? jitter(seed ?? name, 1.6);
  const toPage = (
    <>
      {linkLabel ?? t(kind === "preparation" ? "peek.seeRecipe" : "peek.seeSheet")}
      <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12l14 0" />
        <path d="M13 18l6 -6" />
        <path d="M13 6l6 6" />
      </svg>
    </>
  );
  return (
    <span
      className={[
        styles.card,
        styles[kind],
        visual && visualWide ? styles.wideCard : null,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ ...(angle ? { transform: tiltRotate(angle) } : null), ...style }}
    >
      <span className={styles.head}>
        <span>{heading}</span>
        {reference && <span>{reference}</span>}
      </span>
      {warning && (
        <span className={styles.warning}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 9v4" />
            <path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" />
            <path d="M12 16h.01" />
          </svg>
          {warning}
        </span>
      )}
      {visual && visualWide && <span className={styles.band}>{visual}</span>}
      <span
        className={[styles.top, visual && visualWide ? styles.topWide : null]
          .filter(Boolean)
          .join(" ")}
      >
        {visual ? (
          visualWide ? null : (
            <span className={styles.visual}>{visual}</span>
          )
        ) : image ? (
          <img className={styles.thumb} {...imageAttrs(image)} alt={imageAlt ?? ""} />
        ) : (
          <span className={styles.ph} aria-hidden="true">
            {t("peek.sketch", { subject: imageNote || name })}
          </span>
        )}
        <span className={styles.id}>
          <span className={styles.name} lang={lang}>
            {name}
          </span>
          {shownNativeName(name, native) && (
            <span className={styles.native}>
              <NativeNameText native={native!} />
            </span>
          )}
          {lede && <span className={styles.lede}>{lede}</span>}
        </span>
      </span>
      {rows.length > 0 && (
        <span className={styles.rows}>
          {rows.map((row) => (
            <span key={row.label} className={styles.row}>
              <span className={styles.field}>{row.label}</span>{" "}
              <span className={styles.answer}>{row.value}</span>
            </span>
          ))}
        </span>
      )}
      {(href || onOpen) && (
        <span className={styles.foot}>
          {href ? (
            <Link className={styles.link} href={href} onClick={onOpen}>
              {toPage}
            </Link>
          ) : (
            <button type="button" className={styles.link} onClick={onOpen}>
              {toPage}
            </button>
          )}
        </span>
      )}
    </span>
  );
}

/** Lays the card beside its word: above when there is room, below otherwise, never off screen. */
function place(trigger: HTMLElement, pop: HTMLElement, at: { x: number; y: number }) {
  const boxes = Array.from(trigger.getClientRects());
  // A word that wraps has one box per line: the card goes to the one under the pointer.
  const box =
    boxes.find(
      (b) => at.x >= b.left && at.x <= b.right && at.y >= b.top - 2 && at.y <= b.bottom + 2,
    ) ??
    boxes[0] ??
    trigger.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const w = pop.offsetWidth;
  const h = pop.offsetHeight;
  const left = Math.min(Math.max(EDGE, box.left + box.width / 2 - w / 2), vw - w - EDGE);
  const fitsAbove = box.top - h >= EDGE;
  const fitsBelow = box.bottom + h <= vh - EDGE;
  const above = fitsAbove || (!fitsBelow && box.top > vh - box.bottom);
  const top = above
    ? Math.max(EDGE, box.top - h)
    : Math.min(box.bottom, Math.max(EDGE, vh - h - EDGE));
  pop.style.left = `${left}px`;
  pop.style.top = `${top}px`;
  // It slides in from the side of its word.
  pop.style.setProperty("--peek-from", above ? "6px" : "-6px");
}

export function Peek({
  children,
  variant = "word",
  label,
  tilt,
  className,
  style,
  ...sheet
}: PeekProps) {
  const { kind = "ingredient", name, href, onOpen } = sheet;
  const { t } = useUiTranslation();
  const preview = t("peek.preview", { name });
  const popId = useId();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const popRef = useRef<HTMLSpanElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // What last touched the word: a finger has no hover, so its tap is read differently.
  const pointer = useRef({ type: "mouse", x: -1, y: -1 });
  // A press focuses the word before it clicks it: that focus must not open the card.
  const pressing = useRef(false);
  const quietFocus = useRef(false);

  const wait = (then: () => void, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(then, ms);
  };
  const stay = () => clearTimeout(timer.current);
  const show = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(true);
  }, []);
  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(false);
  }, []);
  const within = useCallback(
    (node: EventTarget | null) =>
      node instanceof Node &&
      (!!triggerRef.current?.contains(node) || !!popRef.current?.contains(node)),
    [],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    if (putBack && putBack !== hide) putBack();
    putBack = hide;
    return () => {
      if (putBack === hide) putBack = null;
    };
  }, [open, hide]);

  // The top layer keeps the card clear of any clipping or container ancestor, and in the
  // document right after its word, so Tab goes from one to the other. Without it the card
  // is carried to the end of the body instead.
  const topLayer =
    typeof HTMLElement !== "undefined" && typeof HTMLElement.prototype.showPopover === "function";

  useBrowserLayoutEffect(() => {
    const pop = popRef.current;
    const trigger = triggerRef.current;
    if (!open || !pop || !trigger) return;
    if (topLayer && !pop.matches(":popover-open")) pop.showPopover();
    place(trigger, pop, pointer.current);
  }, [open, topLayer]);

  // Taken as the card is laid, before the browser paints it: a scroll the moment the card appears
  // already finds the listener there, and puts the card back (a passive effect would come later).
  useBrowserLayoutEffect(() => {
    if (!open) return;
    const onPress = (e: Event) => {
      if (!within(e.target)) hide();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const back = popRef.current?.contains(document.activeElement);
      hide();
      if (back) {
        quietFocus.current = true;
        triggerRef.current?.focus();
        quietFocus.current = false;
      }
    };
    // The card is laid against the viewport: once the page moves, it no longer sits by its word,
    // and goes back. But a keyboard's focus scrolls the page to the word it lands on: while the
    // word or its card holds the focus and the word stays in view, the card follows it instead.
    const onScroll = () => {
      const trigger = triggerRef.current;
      const pop = popRef.current;
      const box = trigger?.getBoundingClientRect();
      if (
        trigger &&
        pop &&
        box &&
        within(document.activeElement) &&
        box.top >= 0 &&
        box.bottom <= window.innerHeight
      ) {
        place(trigger, pop, pointer.current);
        return;
      }
      hide();
    };
    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", hide);
    return () => {
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", hide);
    };
  }, [open, hide, within]);

  const leads = !!href || !!onOpen;
  const visit = () => {
    hide();
    onOpen?.();
  };

  const triggerProps = {
    ref: (el: HTMLElement | null) => {
      triggerRef.current = el;
    },
    "aria-haspopup": "dialog" as const,
    "aria-expanded": open,
    "aria-controls": open ? popId : undefined,
    onPointerEnter: (e: PointerEvent) => {
      const type = e.pointerType || "mouse";
      pointer.current = { type, x: e.clientX, y: e.clientY };
      if (type !== "mouse") return;
      if (open) stay();
      else wait(show, putBack ? SWITCH_DELAY : OPEN_DELAY);
    },
    onPointerLeave: (e: PointerEvent) => {
      if ((e.pointerType || "mouse") !== "mouse") return;
      if (open) wait(hide, CLOSE_DELAY);
      else stay();
    },
    onPointerDown: (e: PointerEvent) => {
      pointer.current = { type: e.pointerType || "mouse", x: e.clientX, y: e.clientY };
      pressing.current = true;
    },
    onPointerUp: (e: PointerEvent) => {
      // A finger's tap focuses the word only after it is lifted, right before the click: the
      // press lasts until that click, which decides (or for a moment, should no click follow).
      if ((e.pointerType || "mouse") === "mouse") pressing.current = false;
      else setTimeout(() => (pressing.current = false), TAP_FOCUS_DELAY);
    },
    onPointerCancel: () => {
      pressing.current = false;
    },
    onFocus: () => {
      if (pressing.current || quietFocus.current) return;
      pointer.current = { ...pointer.current, x: -1, y: -1 };
      show();
    },
    onBlur: (e: FocusEvent) => {
      if (open && !within(e.relatedTarget)) wait(hide, CLOSE_DELAY);
    },
    onClick: (e: MouseEvent) => {
      pressing.current = false;
      // A finger's first tap takes the card out; the card's own link goes to the page.
      // `detail` is 0 when the click comes from the keyboard, whatever was touched before.
      const tapped = pointer.current.type !== "mouse" && e.detail !== 0;
      if (tapped || !leads) {
        e.preventDefault();
        if (open) hide();
        else show();
        return;
      }
      visit();
    },
  };

  const pop = open && (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape and Tab inside the card (a non-modal dialog) put it back
    <span
      ref={popRef}
      id={popId}
      className={styles.pop}
      role="dialog"
      aria-label={preview}
      {...(topLayer ? TOP_LAYER : null)}
      onPointerEnter={stay}
      onPointerLeave={(e) => {
        if ((e.pointerType || "mouse") === "mouse") wait(hide, CLOSE_DELAY);
      }}
      onBlur={(e) => {
        if (!within(e.relatedTarget)) wait(hide, CLOSE_DELAY);
      }}
    >
      <PeekCard {...sheet} tilt={tilt} onOpen={leads ? visit : undefined} />
    </span>
  );

  const root = [styles.root, variant === "icon" ? styles.iconRoot : null, className]
    .filter(Boolean)
    .join(" ");
  // The sign never starts a line of its own: a word joiner ties it to the last word.
  const sign = (
    <span className={styles.sign} aria-hidden="true">
      {WORD_JOINER}
      <Sign kind={kind} />
    </span>
  );

  return (
    <span className={root} style={style}>
      {variant === "icon" ? (
        <button
          type="button"
          className={styles.icon}
          aria-label={label ?? preview}
          {...triggerProps}
        >
          <Sign kind={kind} />
        </button>
      ) : href ? (
        <Link className={styles.word} href={href} {...triggerProps}>
          {children}
          {sign}
        </Link>
      ) : (
        <button type="button" className={styles.word} {...triggerProps}>
          {children}
          {sign}
        </button>
      )}
      {pop &&
        (topLayer || typeof document === "undefined" ? pop : createPortal(pop, document.body))}
    </span>
  );
}
