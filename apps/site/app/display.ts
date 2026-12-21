import { useSyncExternalStore } from "react";
import {
  applyDisplayPrefs,
  DEFAULT_DISPLAY,
  DISPLAY_ATTRIBUTES,
  readDisplayPrefs,
  useBrowserLayoutEffect,
  type DisplayPrefs,
} from "@atlas-gourmand/ui";

/*
 * « Affichage accessible » on the site: the header's switch turns the four settings on or off, the
 * device keeps them, and the page wears them before its first paint. The settings one by one, and
 * keeping them in the journal, arrive with M06 — which must read this key into the journal once,
 * as the mockup reads it (`legacyJournal`), or a reader's setting is lost.
 */

/**
 * Where the device keeps the settings: `Partial<DisplayPrefs>` as JSON, under the key the mockup
 * used before its journal and still reads into it.
 */
export const DISPLAY_KEY = "atlas-gourmand:display";

/**
 * Run in `<head>` before anything is painted: writes the kept settings on `<html>`, so a static
 * page never flashes the journal as drawn before its reader's display. Built from
 * `DISPLAY_ATTRIBUTES`, so it can't drift from what the tokens read. Its text never changes: every
 * page's content security policy lists its hash (`csp.server.ts`).
 */
export const DISPLAY_SCRIPT = `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(DISPLAY_KEY)}))||{},a=${JSON.stringify(DISPLAY_ATTRIBUTES)},k;for(k in a)if(p[k]===true)document.documentElement.setAttribute(a[k][0],a[k][1])}catch(e){}`;

const listeners = new Set<() => void>();
/** The settings shown, read once from `<html>` (what the head's script wrote), then kept here. */
let shown: DisplayPrefs | undefined;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getSnapshot = () => (shown ??= readDisplayPrefs());
// The prerender knows nothing of the device: the switch is drawn off, and reads the page's own
// settings once hydrated — `<html>` already wears them.
const getServerSnapshot = () => DEFAULT_DISPLAY;

/**
 * Shows the settings and keeps them on the device; private browsing just doesn't keep them. The
 * account's display, once signed in, is put on the page through here too.
 */
export function showDisplay(prefs: DisplayPrefs): void {
  shown = prefs;
  applyDisplayPrefs(prefs);
  try {
    localStorage.setItem(DISPLAY_KEY, JSON.stringify(prefs));
  } catch {
    // Storage refused: the setting holds for this page only.
  }
  for (const listener of listeners) listener();
}

/** Where a reader's own change goes besides the device: the account, signed in (`session.ts`). */
let kept: ((prefs: DisplayPrefs) => void) | undefined;

export function keepDisplayWith(keep: (prefs: DisplayPrefs) => void) {
  kept = keep;
}

/** The reader changed the display: shown, kept on the device, and on the account when signed in. */
function setDisplay(prefs: DisplayPrefs): void {
  showDisplay(prefs);
  kept?.(prefs);
}

/** The display's settings and their setter, shared by every frame the page draws. */
export function useDisplay(): [DisplayPrefs, (prefs: DisplayPrefs) => void] {
  // A frame drawn anew with its <html> (the root's error page, and back) finds it bare — React
  // clears the attributes of an <html> it lets go: it wears the settings again before the paint.
  useBrowserLayoutEffect(() => applyDisplayPrefs(getSnapshot()), []);
  return [useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot), setDisplay];
}
