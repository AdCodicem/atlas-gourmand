import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "../core/Button";
import { Stamp, type StampInk, type StampPrint, type StampShape } from "../stamps/Stamp";
import { useUiTranslation } from "../../i18n/i18n";
import styles from "./StampAction.module.css";

/**
 * The stamp you earn — the end-of-recipe block. Until the dish has been cooked
 * the slot stays empty, dotted, and the prompt takes up the space; on click the
 * country's stamp comes down onto it ("heavy" wear, ghost double strike) and
 * the date is handwritten right beside it.
 *
 * The gesture can't be undone: a journal doesn't get un-stamped. It's the page's
 * only reward — hence the layout rule that goes with it: the recipe shows no other
 * stamp, otherwise this one could no longer be earned.
 *
 * Its words (the prompt, the button, « goûtée le … ») come from the `ui` catalog
 * (`stampAction.*`) in the reader's language, the date written by that language's
 * `Intl` format; the stamp's wear follows `seed` when given, so it lands the same in
 * every language.
 * @startingPoint section="Recipe" subtitle="The stamp earned at the end of a recipe" viewport="640x300"
 */
export interface StampActionProps {
  /** The stamp country's identity: ISO 3166-1 alpha-2 code, any case (e.g. "VN") */
  countryCode: string;
  /** The stamp's country, in the reader's language — its accessible name (« Viêt Nam », "Vietnam") */
  country: string;
  /** The stamp's region/city, in the reader's language (« Hanoï ») */
  region?: string;
  /**
   * What the stamp prints — the place's own names, language and script (« VIỆT NAM », « 日本 » over
   * « JAPAN »). Default: `country` and `region`, which also name it aloud.
   */
  stamp?: StampPrint;
  /** Stamp ink (default "red") */
  ink?: StampInk;
  /** Stamp shape (default "round") */
  shape?: StampShape;
  /** Prompt above the button — default « Tu l'as faite ? » (`stampAction.prompt`); "" to hide it */
  prompt?: string;
  /** Button label — default « Tamponner mon carnet » (`stampAction.label`) */
  label?: string;
  /** The button's icon */
  icon?: ReactNode;
  /**
   * Handwritten annotation set beside the stamp. A `Date`, or an ISO day (`"2026-09-04"`), is
   * written in the reader's language — « goûtée le 4 septembre 2026 », "tasted on September 4,
   * 2026"; any other string is an annotation already worded, written as is. Default: that
   * sentence with the day the block was first shown.
   */
  note?: string | Date;
  /**
   * Already stamped — driven by the parent; when omitted, the component keeps its own state. The
   * strike plays only after a click on the block: turned on otherwise, the stamp shows in place
   */
  stamped?: boolean;
  /** Called on click, only once: the button doesn't come back */
  onStamp?: () => void;
  /** Desired stamp width in px (default 150) */
  size?: number;
  /**
   * The only input of the stamp's wear and « N° » when given — a stable id (the recipe's), so the
   * stamp lands identical in every language. Absent, they derive from the printed country/region.
   */
  seed?: string;
  style?: CSSProperties;
}

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };
const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * A day as the reader's language writes it, or `undefined` when `note` is already worded. An ISO
 * day is a calendar day, not an instant: it is written in UTC, so no time zone moves it.
 */
function writtenDay(note: string | Date, intl: string): string | undefined {
  if (note instanceof Date) return new Intl.DateTimeFormat(intl, DAY).format(note);
  const iso = ISO_DAY.exec(note);
  if (!iso) return undefined;
  const at = Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  return new Intl.DateTimeFormat(intl, { ...DAY, timeZone: "UTC" }).format(at);
}

/** The time the prompt takes to withdraw — the annotation takes its place afterwards. */
const LEAVE_MS = 220;

export function StampAction({
  countryCode,
  country,
  region,
  ink = "red",
  shape = "round",
  prompt,
  label,
  icon,
  note,
  stamped,
  onStamp,
  size = 150,
  seed,
  stamp,
  style,
}: StampActionProps) {
  const { t, grammar } = useUiTranslation();
  const [own, setOwn] = useState(false);
  const done = stamped ?? own;

  // The strike only plays when the reader strikes, here: reopening an already stamped recipe
  // shows the stamp in place, without replaying the gesture — and so does a stamp the parent
  // learns of only once mounted (a journal read from the device after the page hydrated). The
  // transition is caught during render, against the last `done` seen, so the stamp and the
  // leaving prompt come in the same frame.
  const [asked, setAsked] = useState(false);
  const [seen, setSeen] = useState(done);
  const [struck, setStruck] = useState(false);
  const [leaving, setLeaving] = useState(false);
  if (done !== seen) {
    setSeen(done);
    if (done && asked) {
      setStruck(true);
      setLeaving(true);
    }
  }
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => setLeaving(false), LEAVE_MS);
    return () => clearTimeout(t);
  }, [leaving]);

  // The date freezes when the block is displayed: the same rendering from one end of
  // the visit to the other, and a parent that wants its own passes `note`.
  const [today] = useState(() => new Date());
  const given = note ?? today;
  const day = writtenDay(given, grammar.intl);
  const annotation = day !== undefined ? t("stampAction.tasted", { date: day }) : String(given);
  const question = prompt ?? t("stampAction.prompt");

  const strike = () => {
    if (done) return;
    setAsked(true);
    if (stamped === undefined) setOwn(true);
    onStamp?.();
  };

  return (
    <div
      className={`${styles.block}${struck ? ` ${styles.jolt}` : ""}`}
      style={{ ["--sa-size" as string]: `${size}px`, ...style }}
    >
      <div className={styles.row}>
        {/* The slot and the stamp share the same cell: the stamp, still
            invisible, gives its size to the empty space awaiting it — so the
            strike moves nothing around it. */}
        <div className={styles.slot}>
          <span
            className={`${styles.print}${done ? "" : ` ${styles.waiting}`}${
              struck ? ` ${styles.struck}` : ""
            }`}
            aria-hidden={done ? undefined : true}
          >
            <Stamp
              countryCode={countryCode}
              country={country}
              region={region}
              {...stamp}
              readAs={{ country, region }}
              ink={ink}
              shape={shape}
              size={size}
              tilt={-3}
              worn="heavy"
              seed={seed}
            />
          </span>
          {!done && <span className={styles.slotGhost} aria-hidden="true" />}
        </div>

        <div className={styles.action} aria-live="polite">
          {(!done || leaving) && (
            <div className={`${styles.invite}${done ? ` ${styles.inviteOut}` : ""}`}>
              {question && <p className={styles.prompt}>{question}</p>}
              <Button variant="secondary" icon={icon} onClick={strike}>
                {label ?? t("stampAction.label")}
              </Button>
            </div>
          )}
          {done && !leaving && (
            <p className={`${styles.note}${struck ? ` ${styles.noteIn}` : ""}`}>{annotation}</p>
          )}
        </div>
      </div>
    </div>
  );
}
