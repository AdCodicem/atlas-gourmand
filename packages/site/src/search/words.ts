import { langOf, type Locale } from "@atlas-gourmand/ui";
import type { TimeWords } from "../content/searchTexts";

/*
 * What the search writes its words with — pure, so the engine and the screens run them in the
 * browser without the content: a template's blanks, a time as a language writes it.
 */

/** A template's blanks filled: `{{name}}` takes `vars.name`; a blank with no value stays as it is. */
export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (blank, name: string) =>
    name in vars ? String(vars[name]) : blank,
  );
}

const pluralRules = new Map<string, Intl.PluralRules>();

/** Which of the two forms a count takes in a locale — « many » reads as `other`, as in the catalogs. */
function pluralForm(locale: Locale, count: number): "one" | "other" {
  const lang = langOf(locale);
  let rules = pluralRules.get(lang);
  if (!rules) pluralRules.set(lang, (rules = new Intl.PluralRules(lang)));
  return rules.select(count) === "one" ? "one" : "other";
}

/** A time in minutes, as a language writes it: « 45 min », « 2 h 30 », « 3 jours ». */
export function writeMinutes(m: number, time: TimeWords, locale: Locale): string {
  if (m >= 1440) {
    const count = Math.round(m / 1440);
    return interpolate(time.days[pluralForm(locale, count)], { count });
  }
  if (m < 60) return interpolate(time.minutes, { m });
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest
    ? interpolate(time.hoursMinutes, { h, m: rest, mm: String(rest).padStart(2, "0") })
    : interpolate(time.hours, { h });
}
