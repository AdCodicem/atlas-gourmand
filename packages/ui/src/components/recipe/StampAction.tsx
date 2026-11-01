import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "../core/Button";
import { Stamp, type StampInk, type StampShape } from "../stamps/Stamp";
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
 * @startingPoint section="Recipe" subtitle="The stamp earned at the end of a recipe" viewport="640x300"
 */
export interface StampActionProps {
  /** The stamp country's identity: ISO 3166-1 alpha-2 code, any case (e.g. "VN") */
  countryCode: string;
  /** Stamp country, as printed (e.g. "Việt Nam") */
  country: string;
  /** Region/city carried by the stamp (e.g. "Hanoï") */
  region?: string;
  /** Stamp ink (default "red") */
  ink?: StampInk;
  /** Stamp shape (default "round") */
  shape?: StampShape;
  /** Prompt above the button — default « Tu l'as faite ? »; "" to hide it */
  prompt?: string;
  /** Button label — default « Tamponner mon carnet » */
  label?: string;
  /** The button's Lucide icon */
  icon?: ReactNode;
  /** Handwritten annotation set beside the stamp — default « goûtée le <today's date> » */
  note?: string;
  /** Already stamped — driven by the parent; when omitted, the component keeps its own state */
  stamped?: boolean;
  /** Called on click, only once: the button doesn't come back */
  onStamp?: () => void;
  /** Desired stamp width in px (default 150) */
  size?: number;
  style?: CSSProperties;
}

const DATE_FR = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** The time the prompt takes to withdraw — the annotation takes its place afterwards. */
const LEAVE_MS = 220;

export function StampAction({
  countryCode,
  country,
  region,
  ink = "red",
  shape = "round",
  prompt = "Tu l'as faite ?",
  label = "Tamponner mon carnet",
  icon,
  note,
  stamped,
  onStamp,
  size = 150,
  style,
}: StampActionProps) {
  const [own, setOwn] = useState(false);
  const done = stamped ?? own;

  // The strike only plays on the transition: reopening an already stamped recipe shows
  // the stamp in place, without replaying the gesture. The transition is caught during
  // render, against the last `done` seen, so the stamp and the leaving prompt come in
  // the same frame.
  const [seen, setSeen] = useState(done);
  const [struck, setStruck] = useState(false);
  const [leaving, setLeaving] = useState(false);
  if (done !== seen) {
    setSeen(done);
    if (done) {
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
  const [defaultNote] = useState(() => `goûtée le ${DATE_FR.format(new Date())}`);

  const strike = () => {
    if (done) return;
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
              ink={ink}
              shape={shape}
              size={size}
              tilt={-3}
              worn="heavy"
            />
          </span>
          {!done && <span className={styles.slotGhost} aria-hidden="true" />}
        </div>

        <div className={styles.action} aria-live="polite">
          {(!done || leaving) && (
            <div className={`${styles.invite}${done ? ` ${styles.inviteOut}` : ""}`}>
              {prompt && <p className={styles.prompt}>{prompt}</p>}
              <Button variant="secondary" icon={icon} onClick={strike}>
                {label}
              </Button>
            </div>
          )}
          {done && !leaving && (
            <p className={`${styles.note}${struck ? ` ${styles.noteIn}` : ""}`}>
              {note ?? defaultNote}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
