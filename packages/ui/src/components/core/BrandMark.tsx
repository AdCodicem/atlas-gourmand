import type { SVGAttributes } from "react";
import mark from "./brandMark.json";
import styles from "./BrandMark.module.css";

/**
 * The journal's mark: a compass rose whose four points are a spoon (north, in vermilion — the red
 * north of a compass), a fork, a knife and chopsticks. This is the reduced drawing, made to read
 * from 16 to 64 px: of the full logo's graduated dial (`apps/site/brand/logo.svg`, from 96 px up)
 * only the outer circle is kept, the star's points are filled and every line is thickened. It
 * stands before the name « Atlas Gourmand », set in Lora 600, which carries the words: the mark
 * itself is decorative (`aria-hidden`).
 */
export interface BrandMarkProps extends Omit<SVGAttributes<SVGSVGElement>, "children"> {
  /** Width and height, a number of px or any CSS length (default `1em`: the text's size). */
  size?: number | string;
}

export function BrandMark({ size = "1em", className, ...rest }: BrandMarkProps) {
  return (
    <svg
      viewBox={mark.viewBox}
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`${styles.mark}${className ? ` ${className}` : ""}`}
      {...rest}
    >
      <path className={styles.ink} fillRule="evenodd" d={mark.ink} />
      <path className={styles.accent} d={mark.accent} />
    </svg>
  );
}
