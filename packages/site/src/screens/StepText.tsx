import { Fragment, type ReactNode } from "react";
import { IconEye } from "@tabler/icons-react";
import { Icon } from "../icons";
import { CUE, stepLines } from "../content/marks";
import s from "./steps.module.css";

export interface StepTextProps {
  /** The step's text, as the reader's choice has it — one action a line */
  body: string;
  /** How a run of words reads: its marks as previews, or as plain words */
  words: (text: string) => ReactNode;
  className?: string;
}

/** A cue's capture, kept by `split` at the odd indexes. */
const CUE_SPLIT = new RegExp(CUE.source);

/** A cue's first word and the rest — a first word that opens a mark goes with its mark whole. */
const lead = (cue: string): [string, string] => {
  const at = cue.startsWith("[[") ? cue.indexOf("]]") + 2 : cue.search(/\s|$/);
  return [cue.slice(0, at), cue.slice(at)];
};

/**
 * A step's text, as the page and the cooking mode write it: a step of one action is its sentence,
 * a step of several a list, one action a line — a line an optional takes whole with it goes, and
 * the step that keeps one action reads as a sentence again. A cue (« ((jusqu'à…)) ») stays in its
 * action's sentence, after an eye, in italics: what to watch for, found at a glance.
 */
export function StepText({ body, words, className }: StepTextProps) {
  const line = (text: string) =>
    text.split(CUE_SPLIT).map((part, i) =>
      i % 2 === 1 ? (
        <em key={i} className={s.cue}>
          {/* The eye holds on to the cue's first word: a line never ends on it. */}
          <span className={s.cueLead}>
            <Icon icon={IconEye} size="1.1em" className={s.cueSign} />
            {words(lead(part)[0])}
          </span>
          {words(lead(part)[1])}
        </em>
      ) : (
        <Fragment key={i}>{words(part)}</Fragment>
      ),
    );
  const lines = stepLines(body);
  return (
    <div className={className}>
      {lines.length === 1 ? (
        line(lines[0])
      ) : (
        // `list-style: none` costs the list semantics under VoiceOver: role="list" restores them.
        <ul role="list" className={s.lines} data-route-marks="">
          {lines.map((text, i) => (
            <li key={i}>{line(text)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
