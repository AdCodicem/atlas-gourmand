import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "../icons";
import { IconChefHat } from "@tabler/icons-react";
import type { IconEntry, IconGroup } from "./iconCatalog";
import styles from "./IconGallery.module.css";

/* The page's one filter, shared by every gallery on it: the field sits at the top of the page,
   the galleries further down, each in its own MDX block. */
let query = "";
const listeners = new Set<() => void>();
const setQuery = (q: string) => {
  query = q;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const useQuery = () => useSyncExternalStore(subscribe, () => query);

/** Lowercase, accents dropped: « bœuf » is found by « boeuf », « épicé » by « epice ». */
const fold = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/œ/g, "oe").toLowerCase();

/** A group's anchor: « Recherche — Au menu » → `icons-recherche-au-menu`. */
const slug = (title: string) =>
  `icons-${fold(title)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;

const matches = (e: IconEntry, group: IconGroup, q: string) =>
  !q || fold(`${e.name} ${e.usage} ${e.snippet} ${group.title}`).includes(fold(q));

/** The field that filters every gallery of the page, by name or use. */
export function IconFilter() {
  const q = useQuery();
  useEffect(() => () => setQuery(""), []);
  return (
    <div className={styles.filterBar}>
      <input
        className={styles.filter}
        type="search"
        value={q}
        placeholder="Filter by name or use — « IconFlame », « volaille », « Maroc »…"
        aria-label="Filter the icons"
        onChange={(e) => setQuery(e.target.value)}
      />
    </div>
  );
}

function Card({ entry }: { entry: IconEntry }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(entry.snippet);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // No clipboard (an insecure context, a refused permission): the snippet stays in the title.
    }
  };
  return (
    <li className={styles.item}>
      <button
        type="button"
        className={styles.card}
        title={`Copy ${entry.snippet}`}
        onClick={onCopy}
      >
        <span className={styles.tile}>{entry.node}</span>
        <code className={styles.name}>{copied ? "Copied" : entry.name}</code>
        <span className={styles.usage}>{entry.usage}</span>
      </button>
      {entry.aside && <span className={styles.aside}>{entry.aside}</span>}
    </li>
  );
}

/** Groups of icons as cards: the icon at its real size, its name, its use; a click copies it. */
export function IconGallery({ groups }: { groups: IconGroup[] }) {
  const q = useQuery();
  const shown = groups
    .map((g) => ({ ...g, entries: g.entries.filter((e) => matches(e, g, q)) }))
    .filter((g) => g.entries.length);
  if (!shown.length) return <p className={styles.empty}>No icon here matches « {q} ».</p>;
  return (
    <div className={styles.gallery}>
      {shown.map((g) => (
        <section key={g.title}>
          {(groups.length > 1 || g.note) && (
            // The id is what the docs' table of contents links to; the count stays out of the
            // heading so the contents list reads the title alone.
            <div className={styles.groupHead}>
              <h3 id={slug(g.title)} className={styles.groupTitle}>
                {g.title}
              </h3>
              <span className={styles.count}>{g.entries.length}</span>
            </div>
          )}
          {g.note && <p className={styles.note}>{g.note}</p>}
          <ul className={styles.grid}>
            {g.entries.map((e, i) => (
              <Card key={`${e.name}-${i}`} entry={e} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** The pen line: the same icon at the brand's 1.75 and at Tabler's own 2. */
export function StrokeDemo() {
  return (
    <div className={styles.strokes}>
      {[
        [1.75, "1.75 — the brand's pen line"],
        [2, "2 — Tabler's default, too heavy"],
      ].map(([w, label]) => (
        <figure key={w} className={styles.stroke}>
          <span className={styles.big}>
            <Icon icon={IconChefHat} size={48} strokeWidth={w as number} />
          </span>
          <figcaption>{label}</figcaption>
        </figure>
      ))}
    </div>
  );
}
