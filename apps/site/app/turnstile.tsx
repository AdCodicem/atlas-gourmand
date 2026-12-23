import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Lang } from "@atlas-gourmand/site/paths";
import page from "@atlas-gourmand/site/page.module.css";

/*
 * The check that a person, not a robot, sends the forms that send an email (ADR 0022): a sign-up,
 * a confirmation link sent again, a forgotten password. Cloudflare Turnstile gives the page a
 * proof, which the API asks Cloudflare about; each serves once. Its script is asked for when the
 * reader sends the form, never before: no other page and no other gesture reaches Cloudflare. It
 * decides in the background, and shows its box only when it has a doubt.
 */

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** How long the check may take while it asks nothing of the reader. */
const PATIENCE_MS = 30_000;

/** The widget's public key, from the build (`VITE_TURNSTILE_SITE_KEY`): none, and no form is checked. */
const SITE_KEY =
  (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() || undefined;

/**
 * Whether the forms are checked, their pages allowing Cloudflare in their policy (`csp.server.ts`):
 * never without the API, which alone reads a proof (`VITE_API_ORIGIN`) — there is no account then.
 */
export const CHECKED =
  SITE_KEY !== undefined && !!(import.meta.env.VITE_API_ORIGIN as string | undefined)?.trim();

/** The forms, as the API names them (`RobotActions`): it refuses a proof given for another. */
export type RobotAction = "sign-up" | "resend-confirmation" | "forgot";

/** What the site uses of Turnstile's script. */
interface Turnstile {
  render(
    place: HTMLElement,
    options: {
      sitekey: string;
      action: RobotAction;
      language: Lang;
      theme: "light";
      size: "flexible";
      appearance: "interaction-only";
      retry: "never";
      "refresh-expired": "never";
      "response-field": false;
      "feedback-enabled": false;
      callback: (proof: string) => void;
      "error-callback": (code: string) => boolean;
      "unsupported-callback": () => void;
      "before-interactive-callback": () => void;
    },
  ): string | undefined;
  remove(widget: string): void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

/** Where the page shows the box, and how it says that it asks for a gesture. */
interface Place {
  element: HTMLElement;
  setAsking: (asking: boolean) => void;
}

/** The place the page on screen gives the box: one form at a time. */
let place: Place | undefined;

/** The place of the box, under the button that sends: nothing to see until Turnstile has a doubt. */
export function RobotCheck() {
  const { t } = useTranslation("account");
  const box = useRef<HTMLDivElement>(null);
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!box.current) return;
    const own: Place = { element: box.current, setAsking };
    place = own;
    return () => {
      if (place === own) place = undefined;
    };
  }, []);
  return (
    <div>
      <div role="status">{asking && <p className={page.hint}>{t("robotCheck")}</p>}</div>
      <div ref={box} />
    </div>
  );
}

/** Cloudflare's script, asked for once; a load that failed is forgotten, the next form tries again. */
let script: Promise<Turnstile> | undefined;

function load(): Promise<Turnstile> {
  script ??= new Promise<Turnstile>((resolve, reject) => {
    const element = document.createElement("script");
    element.src = SCRIPT;
    element.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile didn't start"));
    element.onerror = () => reject(new Error("Turnstile's script didn't load"));
    document.head.append(element);
  }).catch((e: unknown) => {
    script = undefined;
    throw e;
  });
  return script;
}

/** Turnstile's codes for a challenge that failed or ran out of time: the reader may try again. */
const FAILED = /^(?:300|600|1106)/;

/** What a check gave: a proof, or why there is none, in the screens' words. */
type Checked = { proof?: string } | { error: "robot" | "robot-unavailable" };

/**
 * A proof for one call — none, and no error, when the build checks no form. Turnstile may not give
 * one: a challenge that failed (`robot`), or its script blocked, a browser it doesn't know, a key
 * it refuses (`robot-unavailable`).
 */
export async function robotProof(action: RobotAction, lang: Lang): Promise<Checked> {
  if (!SITE_KEY || !CHECKED) return {};
  if (!place) return { error: "robot-unavailable" };
  const sitekey = SITE_KEY;
  const { element, setAsking } = place;
  let late: ReturnType<typeof setTimeout> | undefined;
  let widget: string | undefined;
  let turnstile: Turnstile | undefined;
  let over = false;
  try {
    return await new Promise<Checked>((resolve) => {
      const unavailable = () => resolve({ error: "robot-unavailable" });
      late = setTimeout(unavailable, PATIENCE_MS);
      const run = async () => {
        const loaded = await load();
        // A script that came too late: the reader was told, nothing is drawn.
        if (over) return;
        turnstile = loaded;
        widget = loaded.render(element, {
          sitekey,
          action,
          language: lang,
          theme: "light",
          size: "flexible",
          appearance: "interaction-only",
          retry: "never",
          "refresh-expired": "never",
          "response-field": false,
          "feedback-enabled": false,
          callback: (proof) => resolve({ proof }),
          "error-callback": (code) => {
            if (FAILED.test(code)) resolve({ error: "robot" });
            else unavailable();
            return true;
          },
          "unsupported-callback": unavailable,
          // From there on the reader answers, at their own pace.
          "before-interactive-callback": () => {
            clearTimeout(late);
            setAsking(true);
          },
        });
      };
      run().catch(unavailable);
    });
  } finally {
    over = true;
    clearTimeout(late);
    setAsking(false);
    if (widget) turnstile?.remove(widget);
  }
}
