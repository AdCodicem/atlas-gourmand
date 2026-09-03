import type { CSSProperties, ReactNode } from "react";
import styles from "./RecipeSteps.module.css";

/** Une étape de la route : le geste, sa durée annoncée, l'aparté du carnet. */
export interface RecipeStep {
  /** Le geste en deux ou trois mots (« Le bouillon », « L'écume ») — pas une phrase */
  title?: string;
  /** Le geste raconté au tutoiement */
  body: ReactNode;
  /** Durée ou repos annoncé (« 3 h », « une nuit au frais ») — une annonce, jamais un minuteur */
  duration?: string;
  /** Aparté manuscrit : ce qu'on a appris sur place, jamais une consigne de plus */
  note?: string;
  /**
   * Objet collé sur l'étape — le geste montré en photo (`Polaroid`), l'anecdote
   * qui mérite sa feuille (`StoryCard`). Posé sous la consigne, hors de sa
   * mesure : il porte sa propre largeur.
   */
  aside?: ReactNode;
}

/**
 * La route à suivre — les étapes de la recette tracées comme un itinéraire :
 * jalons numérotés cerclés à l'encre, reliés par le pointillé du carnet. Toute
 * la géométrie dérive du diamètre du jalon, que le conteneur resserre.
 * @startingPoint section="Recette" subtitle="Les étapes tracées en itinéraire pointillé" viewport="720x560"
 */
export interface RecipeStepsProps {
  /** Les étapes dans l'ordre — une par geste, jamais deux gestes dans la même */
  steps: RecipeStep[];
  /** Numéro du premier jalon (défaut 1) — pour scinder la route en deux temps (la veille / le jour même) */
  start?: number;
  style?: CSSProperties;
}

export function RecipeSteps({ steps = [], start = 1, style }: RecipeStepsProps) {
  return (
    // `list-style: none` coûte la sémantique de liste sous VoiceOver : role="list" la rend.
    <ol className={styles.route} role="list" start={start} style={style}>
      {steps.map((step, i) => (
        <li key={i} className={styles.step}>
          {/* L'ordre est déjà porté par la liste : le jalon n'est que son dessin. */}
          <span className={styles.num} aria-hidden="true">
            {start + i}
          </span>
          <div className={styles.body}>
            {(step.title || step.duration) && (
              <div className={styles.head}>
                {step.title && <h3 className={styles.title}>{step.title}</h3>}
                {step.duration && <span className={styles.duration}>{step.duration}</span>}
              </div>
            )}
            {/* `body` accepte du JSX (une mise en avant, un lien) : jamais un <p>. */}
            <div className={styles.text}>{step.body}</div>
            {step.note && <p className={styles.note}>{step.note}</p>}
            {step.aside && <div className={styles.aside}>{step.aside}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
