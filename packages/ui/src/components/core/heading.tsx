import { createContext, useContext, type HTMLAttributes, type ReactNode } from "react";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** The level the next heading takes. Outside any `Section`: 2 — the h1 is the screen's own. */
const LevelContext = createContext<HeadingLevel>(2);

const clamp = (n: number): HeadingLevel => Math.min(6, Math.max(1, n)) as HeadingLevel;

/**
 * The level a component's heading takes: `override` when given, otherwise the one its `Section`
 * hands down. A component's own sub-headings go one deeper (`level + 1`).
 */
export function useHeadingLevel(override?: HeadingLevel): HeadingLevel {
  const level = useContext(LevelContext);
  return override ?? level;
}

export interface SectionProps {
  /**
   * The level the headings inside take — default: one deeper than around it. Set it only where
   * the outline can't be read from the nesting (a page that starts its own count).
   */
  level?: HeadingLevel;
  children?: ReactNode;
}

/**
 * What sits under the heading just above it: every titled component inside (`RecipeCard`,
 * `StoryCard`, `IngredientList`'s groups, `RecipeSteps`…) takes one level deeper, so a page keeps
 * an outline without a jump — h1, then h2, then h3 — wherever a component lands. It renders no
 * element: the page keeps its own markup.
 *
 * ```tsx
 * <h1>Phở bò</h1>
 * <Heading>Ingrédients</Heading>         // h2
 * <Section><IngredientList … /></Section> // its group titles: h3
 * ```
 */
export function Section({ level, children }: SectionProps) {
  const around = useContext(LevelContext);
  return (
    <LevelContext.Provider value={level ?? clamp(around + 1)}>{children}</LevelContext.Provider>
  );
}

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Forces the level — default: the one its `Section` hands down */
  level?: HeadingLevel;
}

/** A heading at the level its `Section` hands down. Its look never depends on its level. */
export function Heading({ level, children, ...rest }: HeadingProps) {
  const Tag = `h${useHeadingLevel(level)}` as const;
  return <Tag {...rest}>{children}</Tag>;
}
