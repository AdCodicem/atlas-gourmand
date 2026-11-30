import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  checkTimers,
  CookTimer,
  CutGauge,
  formatClock,
  hydrateIngredient,
  lineKey,
  pauseTimer,
  PortionCalculator,
  resetTimer,
  resolveIngredient,
  resumeTimer,
  scaleQty,
  setTimerRemaining,
  snoozeTimer,
  StampAction,
  startTimer,
  TimerDial,
  timerRemaining,
  timerStatus,
  type Ingredient,
  type IngredientGroup,
  prefersReducedMotion,
  PSEUDO,
  pseudoWords,
  type Grammar,
  type IngredientChoice,
  type KitchenTimer,
  type Locale,
  type Pantry,
  NativeNameText,
  shownNativeName,
} from "@atlas-gourmand/ui";
import { useBrowserLayoutEffect } from "@atlas-gourmand/ui";
import {
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconDots,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconListCheck,
  IconLogout,
  IconMoon,
  IconRotate,
  IconRubberStamp,
  IconStopwatch,
  IconSun,
} from "@tabler/icons-react";
import { Icon } from "../icons";
import { useGrammar } from "../i18n";
import { useContent } from "./content";
import type { CookedStamp } from "./data";
import { adaptRecipe, type CookCut, type RecipePage } from "./recipePages";
import { plain, useOvenWords } from "./peeks";
import { useMedia } from "./useMedia";
import s from "./site.module.css";

/**
 * « Le mode cuisine »: the recipe page stripped down to what the cook needs with floury hands —
 * the ingredients to get ready, then the steps one after the other. The story, the photos, the
 * map, the previews and the basket stay behind on the recipe page.
 *
 * On a phone or a tablet held upright the steps fill the screen and the ingredients wait in a
 * sheet at the bottom; held sideways (from 768 px), they sit in a column on the left that folds
 * into a strip. The session — servings, what is ready, the steps done, the timers — is kept per
 * recipe in the browser: a reload or a phone gone to sleep finds it as it was, and a timer that
 * ran out meanwhile rings.
 *
 * Everything is read in the reader's language: the recipe's card and page from the content, the
 * mode's own words from the `cook` catalog. The session holds no word — refs, indexes, numbers —
 * so a change of language finds it as it was.
 */
export interface CookingModeProps {
  /** The recipe cooked — one with a page; its card and page are read in the reader's language */
  recipeId: string;
  /**
   * What the cook chose on the recipe page, followed into the page: the lines kept, the steps
   * that still hold, their texts adapted. Nothing marks what changed. A choice holds no word, so
   * it is followed into the page of whatever language is being read.
   */
  choice: IngredientChoice;
  servings: number;
  stamped?: CookedStamp;
  onStamp: () => void;
  onExit: () => void;
}

/** What survives a reload, per recipe — no word: it reads the same in every language. */
interface Session {
  servings: number;
  /** Refs ticked « prêt » */
  ready: string[];
  /** Indexes of the steps done — of the steps as the cook's choice keeps them */
  done: number[];
  /** By step index */
  timers: Record<string, KitchenTimer>;
  started: boolean;
  scale: number;
  wake: boolean;
}

const SCALES = [1, 1.15, 1.3];

const storageKey = (id: string) => `atlas-gourmand:cook:${id}`;

function readSession(id: string): Partial<Session> | undefined {
  try {
    const raw = localStorage.getItem(storageKey(id));
    return raw ? (JSON.parse(raw) as Partial<Session>) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The groups of the page, each line as the cook chose it, named from `pantry` (the catalog in the
 * page's language); removed lines and empty groups go.
 */
function pickedGroups(
  page: RecipePage,
  choice: IngredientChoice,
  pantry: Pantry,
): IngredientGroup[] {
  return page.ingredients
    .filter((g) => !(g.optional && choice.groupsOff[g.id]))
    .map((g) => ({
      ...g,
      items: g.items.flatMap((it) => {
        const k = lineKey(g.id, it.ref);
        if (it.optional && choice.off[k]) return [];
        return [hydrateIngredient(resolveIngredient(it, choice.picks[k] ?? 0), pantry)];
      }),
    }))
    .filter((g) => g.items.length > 0);
}

/** « 1,5 kg d'os à moelle », « 2 oignons » — "1.5 kg of marrow bones": a line as a sentence says it. */
function sayLine(ing: Ingredient, servings: number, base: number, grammar: Grammar): string {
  const q = scaleQty(ing.qty, ing.unit, servings, base, ing, grammar);
  const name = q.name ?? ing.name ?? ing.ref;
  return q.unit ? `${q.qty} ${q.unit} ${grammar.of(name)}` : `${q.qty} ${name}`;
}

/** Where an item stands in a list the grammar writes — characters no text carries. */
const SLOT = /\uE000(\d+)\uE001/;

/**
 * Elements joined as the reader's language writes a list — « a, b et c », "a, b, and c": the
 * grammar writes the list around a placeholder per item, and each element takes its place back.
 */
function joinList(items: ReactNode[], grammar: Grammar, locale: Locale): ReactNode[] {
  const written = grammar.list(items.map((_, i) => `\uE000${i}\uE001`));
  return written
    .split(SLOT)
    .map((part, k) =>
      k % 2 === 1
        ? items[Number(part)]
        : // The pseudo-locale's grammar writes its « et » as French does: mirrored like the page.
          locale === PSEUDO
          ? pseudoWords(part)
          : part,
    )
    .filter((part) => part !== "");
}

/** A soft two-note chime, built on the fly: no sound file to load. */
function chime(ctx: AudioContext) {
  const now = ctx.currentTime;
  [880, 660].forEach((f, k) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, now + k * 0.35);
    g.gain.exponentialRampToValueAtTime(0.25, now + k * 0.35 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + k * 0.35 + 0.6);
    o.connect(g).connect(ctx.destination);
    o.start(now + k * 0.35);
    o.stop(now + k * 0.35 + 0.65);
  });
}

export function CookingMode({
  recipeId,
  choice,
  servings: initialServings,
  stamped,
  onStamp,
  onExit,
}: CookingModeProps) {
  const { t } = useTranslation("cook");
  const content = useContent();
  const grammar = useGrammar();
  // The temperatures written for the cook's oven.
  const ovenSay = useOvenWords();
  const card = content.recipes.find((r) => r.id === recipeId);
  const title = card?.title ?? "";
  const page = content.recipePages[recipeId];
  const { baseServings } = page;
  // The page as the cook chose it, in the language being read — made again when it changes.
  const adapted = useMemo(
    () => adaptRecipe(page, choice, content.pantry),
    [page, choice, content.pantry],
  );
  const groups = pickedGroups(page, adapted.choice, content.pantry);
  const { steps } = adapted;
  const lines = groups.flatMap((g) => g.items);
  const landscape = useMedia("(min-width: 768px) and (orientation: landscape)");

  // ---- the session, kept per recipe --------------------------------------------------------
  const [session, setSession] = useState<Session>(() => ({
    servings: initialServings,
    ready: [],
    done: [],
    timers: {},
    started: false,
    scale: 0,
    wake: true,
    ...readSession(recipeId),
  }));
  const patch = useCallback((p: Partial<Session> | ((cur: Session) => Partial<Session>)) => {
    setSession((cur) => ({ ...cur, ...(typeof p === "function" ? p(cur) : p) }));
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(storageKey(recipeId), JSON.stringify(session));
    } catch {
      // Private browsing, storage full: the session lives as long as the page.
    }
  }, [recipeId, session]);

  // ---- what is only on screen ----------------------------------------------------------------
  const [barOpen, setBarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [colFolded, setColFolded] = useState(false);
  const [timersAway, setTimersAway] = useState(false);
  const [opened, setOpened] = useState<number[]>([]);
  const [gauges, setGauges] = useState<string[]>([]);
  // The timer being adjusted, and what it had left when the adjuster opened.
  const [adjusting, setAdjusting] = useState<{ key: string; value: number } | null>(null);
  const adjust = (key: string) => {
    const t = session.timers[key];
    // The last tick's reading: what the cook sees on the countdown they tapped.
    if (t) setAdjusting({ key, value: Math.round(timerRemaining(t, now)) });
  };
  const [notice, setNotice] = useState<"none" | "ask" | "done">("none");
  const [said, setSaid] = useState("");

  // ---- timers: a tick while one exists, a chime and a notification when one rings ------------
  const [now, setNow] = useState(() => Date.now());
  const audio = useRef<AudioContext | null>(null);
  const lastChime = useRef(0);
  const timerKeys = Object.keys(session.timers);
  const latest = useRef(session.timers);
  useEffect(() => {
    latest.current = session.timers;
  }, [session.timers]);
  // The steps' titles, as the tick reads them when a timer rings.
  const titles = useRef(steps.map((st) => st.title));
  useEffect(() => {
    titles.current = steps.map((st) => st.title);
  }, [steps]);
  useEffect(() => {
    if (timerKeys.length === 0) return;
    const id = setInterval(() => {
      const at = Date.now();
      setNow(at);
      const { timers, rang } = checkTimers(latest.current, at);
      if (timers !== latest.current) patch({ timers });
      if (rang.length) {
        const names = rang.map((k) => titles.current[Number(k)] ?? "").join(", ");
        setSaid(t("timers.rang", { names }));
        if (
          document.hidden &&
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        )
          new Notification(title, { body: t("timers.rang", { names }) });
      }
      // The chime every three seconds while a timer rings.
      if (
        Object.values(timers).some((x) => x.ringing) &&
        audio.current &&
        at - lastChime.current > 3000
      ) {
        lastChime.current = at;
        chime(audio.current);
      }
    }, 500);
    return () => clearInterval(id);
  }, [timerKeys.length, patch, title, t]);
  // Sound only after a gesture: browsers keep it muted before.
  const wakeAudio = () => {
    if (!audio.current && typeof AudioContext !== "undefined") audio.current = new AudioContext();
  };
  const setTimer = (key: string, next: (t: KitchenTimer) => KitchenTimer | null) =>
    patch((cur) => {
      const timers = { ...cur.timers };
      const t = next(timers[key]);
      if (t) timers[key] = t;
      else delete timers[key];
      return { timers };
    });
  const launch = (i: number) => {
    const timer = steps[i]?.cook.timer;
    if (!timer) return;
    wakeAudio();
    patch((cur) => ({
      started: true,
      timers: { ...cur.timers, [i]: startTimer(timer.seconds, Date.now()) },
    }));
    if (
      notice === "none" &&
      typeof Notification !== "undefined" &&
      Notification.permission === "default"
    )
      setNotice("ask");
  };

  // ---- the screen stays awake while the cook asks it to ---------------------------------------
  useEffect(() => {
    if (!session.wake || typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    const take = () => {
      if (document.visibilityState === "visible")
        navigator.wakeLock
          .request("screen")
          .then((l) => (lock = l))
          .catch(() => {});
    };
    take();
    document.addEventListener("visibilitychange", take);
    return () => {
      document.removeEventListener("visibilitychange", take);
      lock?.release().catch(() => {});
    };
  }, [session.wake]);

  // ---- steps --------------------------------------------------------------------------------
  const { servings, ready, done, started } = session;
  const current = started ? steps.findIndex((_, i) => !done.includes(i)) : -1;
  const allDone = done.length === steps.length;
  const routeRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Array<HTMLElement | null>>([]);
  const endRef = useRef<HTMLElement>(null);
  const scrollTo = (el: HTMLElement | null | undefined, smooth: boolean) => {
    const pane = routeRef.current;
    if (!pane || !el) return;
    const top =
      el.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop - 10;
    const reduce = prefersReducedMotion();
    pane.scrollTo({ top, behavior: smooth && !reduce ? "smooth" : "auto" });
  };
  const nextEl = (doneNow: number[]) => {
    const n = steps.findIndex((_, i) => !doneNow.includes(i));
    return n === -1 ? endRef.current : stepRefs.current[n];
  };
  // « C'est fait »: the finished step stays open while the pane glides down to the next one,
  // then folds away above, the scroll compensated so what is read doesn't move.
  const foldTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const finish = (i: number) => {
    const doneNow = [...done, i];
    patch({ done: doneNow, started: true });
    setOpened((o) => [...o, i]);
    requestAnimationFrame(() => scrollTo(nextEl(doneNow), true));
    clearTimeout(foldTimer.current);
    foldTimer.current = setTimeout(() => {
      const target = nextEl(doneNow);
      const before = target?.getBoundingClientRect().top ?? 0;
      setOpened((o) => o.filter((k) => k !== i));
      requestAnimationFrame(() => {
        const pane = routeRef.current;
        if (pane && target) pane.scrollTop += target.getBoundingClientRect().top - before;
      });
    }, 900);
  };
  useEffect(() => () => clearTimeout(foldTimer.current), []);
  // Coming back to a session under way: the current step is in view.
  useBrowserLayoutEffect(() => {
    if (started) scrollTo(current === -1 ? endRef.current : stepRefs.current[current], false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = () => {
    patch({ started: true });
    setSheetOpen(false);
    requestAnimationFrame(() => scrollTo(stepRefs.current[0], true));
  };
  const restart = () => {
    patch({ ready: [], done: [], timers: {}, started: false });
    setOpened([]);
    setMenuOpen(false);
    setSheetOpen(false);
  };

  // ---- pieces -------------------------------------------------------------------------------
  const readyCount = lines.filter((l) => ready.includes(l.ref)).length;
  const counter = `${readyCount}/${lines.length}`;
  const toggleReady = (ref: string) =>
    patch((cur) => ({
      ready: cur.ready.includes(ref) ? cur.ready.filter((r) => r !== ref) : [...cur.ready, ref],
    }));
  const technique = (id: string) => content.techniqueSheets.find((x) => x.id === id);

  const gaugeOf = (cut: CookCut | undefined) => {
    if (!cut) return null;
    return (
      <figure className={s.cookGauge}>
        <div className={s.cookGaugePaper}>
          <CutGauge {...cut.gauge} />
        </div>
        <figcaption className={s.cookGaugeCaption}>
          {t("step.cut", { technique: technique(cut.technique)?.name ?? "", what: cut.what })}
        </figcaption>
      </figure>
    );
  };

  const prepList = (
    <div className={s.cookPrep}>
      <PortionCalculator
        label={t("ingredients.servings")}
        value={servings}
        onChange={(v) => patch({ servings: v })}
        style={{ marginTop: 4 }}
      />
      {groups.map((g) => (
        <section key={g.id} className={s.cookGroup}>
          <h3 className={s.cookGroupTitle}>{g.title}</h3>
          {g.note && <p className={s.cookGroupNote}>{g.note}</p>}
          <ul role="list" className={s.cookLines}>
            {g.items.map((ing) => {
              const q = scaleQty(ing.qty, ing.unit, servings, baseServings, ing, grammar);
              const isReady = ready.includes(ing.ref);
              const cut = page.prepCuts[ing.ref];
              const gaugeOpen = gauges.includes(ing.ref);
              return (
                <li key={ing.ref} className={s.cookLine} data-ready={isReady || undefined}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isReady}
                    className={s.cookLineToggle}
                    onClick={() => toggleReady(ing.ref)}
                  >
                    <span className={s.cookBox} aria-hidden="true">
                      {isReady && <Icon icon={IconCheck} size={18} strokeWidth={2.5} />}
                    </span>
                    <span className={s.cookQty}>
                      {q.qty}
                      {q.unit && <> {q.unit}</>}
                    </span>
                    <span className={s.cookName}>
                      {q.name ?? ing.name}
                      {ing.note && <em> {ing.note}</em>}
                      {ing.prep && <em> {ing.prep}</em>}
                    </span>
                  </button>
                  {cut && (
                    <button
                      type="button"
                      className={s.cookGaugeToggle}
                      aria-expanded={gaugeOpen}
                      onClick={() =>
                        setGauges((all) =>
                          all.includes(ing.ref)
                            ? all.filter((r) => r !== ing.ref)
                            : [...all, ing.ref],
                        )
                      }
                    >
                      {t("ingredients.gauge")}
                    </button>
                  )}
                  {cut && gaugeOpen && gaugeOf(cut)}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {!started && (
        <div className={s.cookGo}>
          <p className={s.cookGoHint}>
            {readyCount === lines.length
              ? t("ingredients.allReady")
              : t("ingredients.someReady", { ready: readyCount, total: lines.length })}
          </p>
          <Button full onClick={go}>
            {t("ingredients.start")}
          </Button>
        </div>
      )}
    </div>
  );

  const route = (
    <div className={s.cookRoute}>
      {notice === "ask" && (
        <div className={s.cookNotice} role="status">
          <p>{t("notice.ask")}</p>
          <div className={s.cookNoticeActions}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                Notification.requestPermission().finally(() => setNotice("done"));
              }}
            >
              {t("notice.yes")}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setNotice("done")}>
              {t("notice.no")}
            </Button>
          </div>
        </div>
      )}
      <ol role="list" className={s.cookSteps}>
        {steps.map((step, i) => {
          const { cook } = step;
          const isDone = done.includes(i);
          const isCurrent = i === current;
          const open = !isDone || opened.includes(i);
          const timer = session.timers[i];
          // « group:ref » names the line of one group — the garlic of the sauce, not of the rolls.
          const uses = cook.uses
            .map((key) => {
              const at = key.indexOf(":");
              if (at < 0) return lines.find((l) => l.ref === key);
              const g = groups.find((x) => x.id === key.slice(0, at));
              return g?.items.find((l) => l.ref === key.slice(at + 1));
            })
            .filter((l): l is Ingredient => !!l);
          const badge = (
            <span className={s.cookBadge} aria-hidden="true">
              {isDone ? <Icon icon={IconCheck} size={18} strokeWidth={2.5} /> : i + 1}
            </span>
          );
          return (
            <li
              key={i}
              ref={(el) => {
                stepRefs.current[i] = el;
              }}
              className={s.cookStep}
              data-state={isDone ? "done" : isCurrent ? "current" : "next"}
              data-last={i === steps.length - 1 || undefined}
            >
              <span className={s.cookRail} aria-hidden="true">
                {badge}
              </span>
              <div className={s.cookStepBody}>
                {isDone ? (
                  <button
                    type="button"
                    className={s.cookStepHead}
                    aria-expanded={open}
                    onClick={() =>
                      setOpened((o) => (o.includes(i) ? o.filter((k) => k !== i) : [...o, i]))
                    }
                  >
                    {badge}
                    <h3 className={s.cookStepTitle}>{step.title}</h3>
                    <span className={s.cookTag}>{t("step.done")}</span>
                    <Icon
                      icon={IconChevronDown}
                      size={22}
                      className={s.cookChevron}
                      data-open={open || undefined}
                    />
                  </button>
                ) : (
                  <div className={s.cookStepHead}>
                    {badge}
                    <h3 className={s.cookStepTitle}>{step.title}</h3>
                    {isCurrent && <span className={s.cookTag}>{t("step.current")}</span>}
                  </div>
                )}
                {open && (
                  <>
                    <p className={s.cookText}>{plain(step.body, ovenSay)}</p>
                    {uses.length > 0 && (
                      <div className={s.cookUses}>
                        <span className={s.cookUsesLabel}>{t("step.uses")}</span>
                        <ul role="list" className={s.cookUsesList}>
                          {joinList(
                            uses.map((l) => (
                              <li key={l.ref} data-ready={ready.includes(l.ref) || undefined}>
                                {sayLine(l, servings, baseServings, grammar)}
                              </li>
                            )),
                            grammar,
                            content.locale,
                          )}
                        </ul>
                      </div>
                    )}
                    {cook.cuts?.map((c) => (
                      <div key={c.technique}>{gaugeOf(c)}</div>
                    ))}
                    {cook.tip && (
                      <p className={s.cookTip}>
                        <span className={s.tip}>{t("step.tip", { tip: cook.tip })}</span>
                      </p>
                    )}
                    {cook.timer && !timer && (
                      <button type="button" className={s.cookLaunch} onClick={() => launch(i)}>
                        <Icon icon={IconStopwatch} size={22} />
                        {t("step.startTimer", { time: cook.timer.label })}
                      </button>
                    )}
                    {cook.timer && timer && (
                      <CookTimer
                        variant="inline"
                        className={s.cookInlineTimer}
                        remaining={timerRemaining(timer, now)}
                        status={timerStatus(timer)}
                        duration={timer.duration}
                        onPause={() => setTimer(String(i), (t) => pauseTimer(t, Date.now()))}
                        onResume={() => setTimer(String(i), (t) => resumeTimer(t, Date.now()))}
                        onReset={() => setTimer(String(i), resetTimer)}
                        onSnooze={() => setTimer(String(i), (t) => snoozeTimer(t, Date.now()))}
                        onStop={() => setTimer(String(i), () => null)}
                        onAdjust={() => adjust(String(i))}
                      />
                    )}
                    {isCurrent && (
                      <Button full onClick={() => finish(i)} style={{ marginTop: 16 }}>
                        <Icon icon={IconCheck} size={22} strokeWidth={2} />
                        {t("step.finish")}
                      </Button>
                    )}
                    {isDone && (
                      <button
                        type="button"
                        className={s.cookUndo}
                        onClick={() => patch({ done: done.filter((k) => k !== i) })}
                      >
                        {t("step.undo")}
                      </button>
                    )}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {allDone && (
        <section ref={endRef} className={s.cookEnd}>
          <p className={s.cookEndNote}>{t("end.note")}</p>
          {/* The recipe's own stamp — its family's shape, its ink — seeded by its id: the same in every language. */}
          <StampAction
            countryCode={card?.countryCode ?? ""}
            country={card?.country ?? ""}
            region={card?.region}
            stamp={card?.stamp}
            ink={card?.ink}
            shape={card?.stampShape}
            seed={recipeId}
            prompt=""
            icon={<Icon icon={IconRubberStamp} />}
            stamped={!!stamped}
            // The ISO day: the stamp writes « goûtée le … » in the reader's language itself.
            note={stamped?.date}
            onStamp={onStamp}
          />
          {stamped && (
            <Button variant="secondary" full onClick={onExit} style={{ marginTop: 16 }}>
              {t("end.exit")}
            </Button>
          )}
        </section>
      )}
    </div>
  );

  // ---- timers' sheet --------------------------------------------------------------------------
  const timerRows = timerKeys.map((k) => {
    const t = session.timers[k];
    return (
      <CookTimer
        key={k}
        className={s.cookDockRow}
        label={steps[Number(k)]?.title}
        remaining={timerRemaining(t, now)}
        status={timerStatus(t)}
        duration={t.duration}
        onPause={() => setTimer(k, (x) => pauseTimer(x, Date.now()))}
        onResume={() => setTimer(k, (x) => resumeTimer(x, Date.now()))}
        onReset={() => setTimer(k, resetTimer)}
        onSnooze={() => setTimer(k, (x) => snoozeTimer(x, Date.now()))}
        onStop={() => setTimer(k, () => null)}
        onAdjust={() => adjust(k)}
      />
    );
  });
  // Folded to the left (sideways only): at the foot of the ingredient column, or in its strip.
  const away = landscape && timersAway && timerKeys.length > 0;
  const awayChips = timerKeys.map((k) => {
    const t = session.timers[k];
    return (
      <span key={k} className={s.cookChip} data-ringing={t.ringing || undefined}>
        {colFolded ? null : <>{steps[Number(k)]?.title} </>}
        <b>{t.ringing ? "0:00" : formatClock(timerRemaining(t, now))}</b>
      </span>
    );
  });
  const sheetStarted = !landscape && started;
  const showDock = !away && (timerKeys.length > 0 || sheetStarted);

  const ingHead = (
    <div className={s.cookIngHead}>
      <Icon icon={IconListCheck} size={22} />
      <h2 className={s.cookH2}>{t("ingredients.title")}</h2>
      <span className={s.cookCount}>{counter}</span>
      <span className={s.cookSpacer} />
      {landscape ? (
        <button
          type="button"
          className={s.cookIconBtn}
          aria-expanded="true"
          aria-label={t("ingredients.fold")}
          title={t("ingredients.fold")}
          onClick={() => setColFolded(true)}
        >
          <Icon icon={IconLayoutSidebarLeftCollapse} size={24} />
        </button>
      ) : (
        sheetStarted && (
          <button
            type="button"
            className={s.cookIconBtn}
            aria-label={t("ingredients.close")}
            onClick={() => setSheetOpen(false)}
          >
            <Icon icon={IconChevronDown} size={24} />
          </button>
        )
      )}
    </div>
  );

  const ingPane = (
    <aside
      className={s.cookIngPane}
      data-mode={landscape ? "column" : sheetStarted ? "sheet" : "page"}
      data-folded={(landscape && colFolded) || undefined}
      data-open={(sheetStarted && sheetOpen) || undefined}
      aria-label={t("ingredients.title")}
    >
      {landscape && colFolded ? (
        <>
          <button
            type="button"
            className={s.cookStrip}
            aria-expanded="false"
            aria-label={t("ingredients.unfold")}
            onClick={() => setColFolded(false)}
          >
            <Icon icon={IconLayoutSidebarLeftExpand} size={24} />
            <Icon icon={IconListCheck} size={22} />
            <span className={s.cookStripLabel}>
              {t("ingredients.title")} <span className={s.cookCount}>{counter}</span>
            </span>
          </button>
          {away && (
            <button
              type="button"
              className={s.cookStripTimers}
              aria-label={t("timers.unfold")}
              onClick={() => setTimersAway(false)}
            >
              <Icon icon={IconStopwatch} size={22} />
              {awayChips}
            </button>
          )}
        </>
      ) : (
        <>
          <div className={s.cookIngScroll}>
            {ingHead}
            {!started && <p className={s.cookIntro}>{t("ingredients.intro")}</p>}
            {prepList}
          </div>
          {away && (
            <button
              type="button"
              className={s.cookColTimers}
              aria-label={t("timers.unfold")}
              onClick={() => setTimersAway(false)}
            >
              <Icon icon={IconStopwatch} size={22} />
              <span className={s.cookChips}>{awayChips}</span>
            </button>
          )}
        </>
      )}
    </aside>
  );

  // The cooking mode is the whole page: one landmark, the dish its heading.
  return (
    <main
      className={s.cook}
      data-layout={landscape ? "columns" : "sheet"}
      style={{ ["--cook-scale" as string]: SCALES[session.scale] ?? 1 }}
    >
      {/* The band never leaves: the burger, the dish, the mode. */}
      <div className={s.cookBand}>
        <button
          type="button"
          className={s.cookIconBtn}
          aria-expanded={barOpen}
          aria-label={barOpen ? t("band.hideSettings") : t("band.showSettings")}
          onClick={() => {
            setBarOpen((o) => !o);
            setMenuOpen(false);
          }}
        >
          <svg
            className={s.cookBurger}
            data-open={barOpen || undefined}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M4 6h16" />
            <path d="M4 12h16" />
            <path d="M4 18h16" />
          </svg>
        </button>
        {/* The dish, and on the same line its own name when the page gives it another. */}
        <h1 className={s.cookTitle}>
          <span lang={card?.lang}>{title}</span>
          {card && shownNativeName(title, card.native) && (
            <span className={s.cookNative}>
              <NativeNameText native={card.native!} />
            </span>
          )}
        </h1>
        <span className={s.cookMode}>{t("band.mode")}</span>
      </div>
      <div
        className={s.cookBar}
        data-open={barOpen || undefined}
        // Folded away, its controls leave the tab order and the accessibility tree.
        ref={(el) => {
          if (el) el.inert = !barOpen;
        }}
      >
        <button
          type="button"
          className={s.cookWake}
          aria-pressed={session.wake}
          aria-label={t("bar.wake")}
          onClick={() => patch({ wake: !session.wake })}
        >
          <Icon icon={session.wake ? IconSun : IconMoon} size={18} />
          {session.wake ? t("bar.wakeOn") : t("bar.wakeOff")}
        </button>
        <button
          type="button"
          className={s.cookScaleBtn}
          aria-label={t("bar.smaller")}
          disabled={session.scale === 0}
          onClick={() => patch({ scale: Math.max(0, session.scale - 1) })}
        >
          {t("bar.smallerSign")}
        </button>
        <button
          type="button"
          className={s.cookScaleBtn}
          aria-label={t("bar.larger")}
          disabled={session.scale === SCALES.length - 1}
          onClick={() => patch({ scale: Math.min(SCALES.length - 1, session.scale + 1) })}
        >
          {t("bar.largerSign")}
        </button>
        <button
          type="button"
          className={s.cookIconBtn}
          aria-label={t("bar.more")}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <Icon icon={IconDots} size={24} />
        </button>
        <button
          type="button"
          className={s.cookIconBtn}
          aria-label={t("bar.exit")}
          title={t("bar.exit")}
          onClick={onExit}
        >
          <Icon icon={IconLogout} size={24} />
        </button>
      </div>
      {/* Outside the bar, which clips its height as it slides. */}
      {barOpen && menuOpen && (
        <div className={s.cookMenu}>
          <button type="button" className={s.cookMenuItem} onClick={restart}>
            <Icon icon={IconRotate} size={20} />
            {t("menu.restart")}
          </button>
          <p className={s.cookMenuNote}>{t("menu.restartNote")}</p>
        </div>
      )}

      <div className={s.cookMain}>
        {(landscape || !started || sheetOpen) && ingPane}
        {(landscape || started) && (
          <div ref={routeRef} className={s.cookRoutePane}>
            {route}
          </div>
        )}
      </div>

      {showDock && (
        <div className={s.cookDock}>
          {landscape && timerKeys.length > 0 && (
            <button
              type="button"
              className={s.cookDockFold}
              aria-label={t("timers.fold")}
              title={t("timers.foldTitle")}
              onClick={() => setTimersAway(true)}
            >
              <Icon icon={IconLayoutSidebarLeftCollapse} size={24} />
            </button>
          )}
          {sheetStarted && (
            <button
              type="button"
              className={s.cookSheetBtn}
              aria-expanded={sheetOpen}
              onClick={() => setSheetOpen((o) => !o)}
            >
              <Icon icon={IconListCheck} size={22} />
              {t("ingredients.title")} <span className={s.cookCount}>{counter}</span>
              <span className={s.cookSpacer} />
              <Icon icon={IconChevronUp} size={20} />
            </button>
          )}
          {timerRows.length > 0 && <div className={s.cookDockRows}>{timerRows}</div>}
        </div>
      )}

      {adjusting && session.timers[adjusting.key] && (
        <AdjustDialog onClose={() => setAdjusting(null)}>
          <TimerDial
            value={adjusting.value}
            step={steps[Number(adjusting.key)]?.title}
            onCancel={() => setAdjusting(null)}
            onApply={(sec) => {
              setTimer(adjusting.key, (t) => setTimerRemaining(t, sec, Date.now()));
              setAdjusting(null);
            }}
          />
        </AdjustDialog>
      )}

      <div aria-live="assertive" className={s.srOnly}>
        {said}
      </div>
    </main>
  );
}

/** The adjuster's modal: a sheet from the bottom upright, a card sideways — no scrim, paper is opaque. */
function AdjustDialog({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const { t } = useTranslation("cook");
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) {
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", "");
    }
  }, []);
  return (
    <dialog
      ref={ref}
      className={s.cookDialog}
      aria-label={t("timers.adjust")}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {children}
    </dialog>
  );
}
