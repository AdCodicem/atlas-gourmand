import { useId, useState, type CSSProperties } from "react";
import styles from "./TermFacet.module.css";
import facet from "./facet.module.css";
import { foldText } from "./facets";
import { Count, sayResults } from "./fold";

/** A term the reader can ask for or rule out — an ingredient. */
export interface TermOption {
  /** English key (a pantry ref) */
  value: string;
  /** Displayed text */
  label: string;
}

/** A chosen term: required (`with`) or excluded (`without`). */
export interface TermChoice {
  value: string;
  mode: "with" | "without";
}

/**
 * Terms to require or rule out — the ingredients of a recipe search. A two-way switch says
 * what the next term will do (« Avec », « Sans »); the field finds a term as you type, case
 * and accents aside, each proposal with what adding it would show; Enter takes the first.
 * Chosen terms sit below as green tags (« avec citron vert ») or red ones (« sans porc »), each
 * removable. Under them, `suggestions` — what the current results call for most, most often
 * first — add a term in one click.
 *
 * Every chosen term counts: the facet ANDs them — all the « avec », none of the « sans ».
 * @startingPoint section="Explore" subtitle="Ingredients to require or rule out, with autocomplete and suggestions" viewport="360x420"
 */
export interface TermFacetProps {
  /** The facet's name, for accessible names */
  label: string;
  /** Every term the field can find */
  options: TermOption[];
  chosen: TermChoice[];
  onChange: (chosen: TermChoice[]) => void;
  /** Items adding that term in that mode would show */
  countOf: (value: string, mode: TermChoice["mode"]) => number;
  /** One-click terms, with their counts; chosen ones are left out */
  suggestions?: (TermOption & { count: number })[];
  /** Title over the suggestions — default « Dans ces recettes » */
  suggestionsTitle?: string;
  /** The field's placeholder per mode */
  placeholder?: { with: string; without: string };
  /** How many proposals the field shows at most — default 6 */
  maxMatches?: number;
  /** How a count is read out — default « 3 résultats » */
  sayCount?: (n: number) => string;
  className?: string;
  style?: CSSProperties;
}

export function TermFacet({
  label,
  options,
  chosen,
  onChange,
  countOf,
  suggestions = [],
  suggestionsTitle = "Dans ces recettes",
  placeholder = { with: "Un ingrédient à mettre…", without: "Un ingrédient à éviter…" },
  maxMatches = 6,
  sayCount = sayResults,
  className,
  style,
}: TermFacetProps) {
  const [mode, setMode] = useState<TermChoice["mode"]>("with");
  const [text, setText] = useState("");
  const id = useId();
  const taken = new Set(chosen.map((c) => c.value));
  const labelOf = new Map(options.map((o) => [o.value, o.label]));
  const q = foldText(text.trim());
  const matches = q
    ? options
        .filter((o) => !taken.has(o.value) && foldText(o.label).includes(q))
        .slice(0, maxMatches)
    : [];
  const word = (m: TermChoice["mode"]) => (m === "with" ? "avec" : "sans");
  const add = (value: string) => {
    onChange([...chosen, { value, mode }]);
    setText("");
  };

  return (
    <div className={[styles.root, className].filter(Boolean).join(" ")} style={style}>
      <div role="group" aria-label="Avec ou sans" className={styles.switch}>
        {(["with", "without"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
            {m === "with" ? "Avec" : "Sans"}
          </button>
        ))}
      </div>

      <div className={styles.field}>
        {/* Tabler's search */}
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
          <path d="M21 21l-6 -6" />
        </svg>
        <input
          type="text"
          aria-label={placeholder[mode]}
          aria-controls={matches.length ? `${id}-matches` : undefined}
          placeholder={placeholder[mode]}
          value={text}
          autoComplete="off"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && matches.length) {
              e.preventDefault();
              add(matches[0].value);
            } else if (e.key === "Escape") setText("");
          }}
        />
      </div>

      {matches.length > 0 && (
        <div id={`${id}-matches`} className={styles.matches}>
          {matches.map((m) => (
            <button
              key={m.value}
              type="button"
              className={styles.match}
              onClick={() => add(m.value)}
            >
              <span className={styles.prefix} data-mode={mode}>
                {word(mode)}
              </span>{" "}
              <span className={styles.matchLabel}>{m.label}</span>
              <Count n={countOf(m.value, mode)} say={sayCount} className={facet.count} />
            </button>
          ))}
        </div>
      )}

      {chosen.length > 0 && (
        <div role="group" aria-label={`${label} choisis`} className={styles.chosen}>
          {chosen.map((c) => {
            const text = `${word(c.mode)} ${labelOf.get(c.value) ?? c.value}`;
            return (
              <span key={c.value} className={styles.tag} data-mode={c.mode}>
                {text}
                <button
                  type="button"
                  aria-label={`Retirer « ${text} »`}
                  onClick={() => onChange(chosen.filter((x) => x.value !== c.value))}
                >
                  {/* Tabler's x */}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18 6l-12 12" />
                    <path d="M6 6l12 12" />
                  </svg>
                </button>
              </span>
            );
          })}
        </div>
      )}

      {suggestions.some((s) => !taken.has(s.value)) && (
        <div className={styles.suggestions}>
          <div className={facet.groupTitle} id={`${id}-sugg`}>
            {suggestionsTitle}
          </div>
          <div role="group" aria-labelledby={`${id}-sugg`} className={styles.chips}>
            {suggestions
              .filter((s) => !taken.has(s.value) && s.count > 0)
              .map((s) => (
                <button
                  key={s.value}
                  type="button"
                  className={styles.chip}
                  onClick={() => add(s.value)}
                >
                  <span className={facet.sr}>{word(mode)} </span>
                  {s.label}
                  <Count n={s.count} say={sayCount} className={styles.chipCount} />
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
