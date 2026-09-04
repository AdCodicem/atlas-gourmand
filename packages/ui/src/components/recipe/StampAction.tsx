import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "../core/Button";
import { Stamp, type StampInk, type StampShape } from "../stamps/Stamp";
import styles from "./StampAction.module.css";

/**
 * Le tampon qui se gagne — bloc de fin de recette. Tant que le plat n'a pas été
 * cuisiné l'emplacement reste vide, en pointillés, et l'invite occupe la place ;
 * au clic le tampon du pays vient s'y écraser (usure « heavy », double frappe
 * fantôme) et la date s'écrit à la main juste à côté.
 *
 * Le geste ne s'annule pas : un carnet ne se dé-tamponne pas. C'est la seule
 * récompense de la page — d'où la règle de mise en page qui l'accompagne : la
 * recette n'affiche aucun autre tampon, sans quoi celui-ci ne se gagnerait plus.
 * @startingPoint section="Recette" subtitle="Le tampon qui se gagne en fin de recette" viewport="640x300"
 */
export interface StampActionProps {
  /** Pays du tampon (ex: "Việt Nam") */
  country: string;
  /** Région/ville portée par le tampon (ex: "Hanoï") */
  region?: string;
  /** Encre du tampon (défaut "red") */
  ink?: StampInk;
  /** Forme du tampon (défaut "round") */
  shape?: StampShape;
  /** Invite au-dessus du bouton — défaut « Tu l'as faite ? » ; "" pour la masquer */
  prompt?: string;
  /** Libellé du bouton — défaut « Tamponner mon carnet » */
  label?: string;
  /** Icône Lucide du bouton */
  icon?: ReactNode;
  /** Annotation manuscrite posée à côté du tampon — défaut « goûtée le <date du jour> » */
  note?: string;
  /** Déjà tamponné — piloté par le parent ; omis, le composant garde son propre état */
  stamped?: boolean;
  /** Appelé au clic, une seule fois : le bouton ne revient pas */
  onStamp?: () => void;
  /** Largeur souhaitée du tampon en px (défaut 150) */
  size?: number;
  style?: CSSProperties;
}

const DATE_FR = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** Le temps que l'invite se retire — l'annotation prend sa place ensuite. */
const LEAVE_MS = 220;

export function StampAction({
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

  // La frappe ne joue qu'au passage : rouvrir une recette déjà tamponnée montre
  // le tampon posé, sans rejouer le geste.
  const mounted = useRef(false);
  const [struck, setStruck] = useState(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (done) setStruck(true);
  }, [done]);

  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (!struck) return;
    setLeaving(true);
    const t = setTimeout(() => setLeaving(false), LEAVE_MS);
    return () => clearTimeout(t);
  }, [struck]);

  // La date se fige à l'affichage du bloc : le même rendu d'un bout à l'autre
  // de la visite, et un parent qui veut la sienne passe `note`.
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
        {/* L'emplacement et le tampon partagent la même case : le tampon, encore
            invisible, donne sa taille au vide qui l'attend — la frappe ne
            déplace donc rien autour d'elle. */}
        <div className={styles.slot}>
          <span
            className={`${styles.print}${done ? "" : ` ${styles.waiting}`}${
              struck ? ` ${styles.struck}` : ""
            }`}
            aria-hidden={done ? undefined : true}
          >
            <Stamp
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
