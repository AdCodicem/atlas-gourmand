import type { ReactElement } from "react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { createUiI18n } from "../../i18n/i18n";
import { StoryCard } from "./StoryCard";

const STORY = "J'ai goûté ce phở un matin de brume, rue Bát Đàn.";

describe("StoryCard", () => {
  it("titles it « Carnet de route » by default, story in the ruled area", () => {
    const { getByText } = render(<StoryCard>{STORY}</StoryCard>);
    expect(getByText("Carnet de route").tagName).toBe("H2");
    const story = getByText(STORY);
    expect(story.className).toMatch(/body/);
    // The story locks onto the rules: the ruled area is what carries them.
    expect(story.parentElement?.className).toMatch(/ruled/);
  });

  it("signs only if the place is given, preceded by the dash", () => {
    const { queryByText } = render(<StoryCard>{STORY}</StoryCard>);
    expect(queryByText(/^—/)).toBeNull();
    const { getByText } = render(<StoryCard place="Hà Nội, mars 2026">{STORY}</StoryCard>);
    expect(getByText("— Hà Nội, mars 2026")).toBeTruthy();
  });

  it("writes the story by hand by default, in serif on request", () => {
    const cls = (c: Element) => c.querySelector("p")?.className ?? "";
    expect(cls(render(<StoryCard>{STORY}</StoryCard>).container)).toMatch(/hand/);
    const serif = render(<StoryCard hand={false}>{STORY}</StoryCard>).container;
    expect(cls(serif)).toMatch(/serif/);
    expect(cls(serif)).not.toMatch(/hand/);
  });

  it("crumples and tilts deterministically, from the title and the place", () => {
    const fingerprint = (c: Element) => ({
      seed: c.querySelector("feTurbulence")?.getAttribute("seed"),
      angle: c.querySelector("aside")?.getAttribute("style"),
    });
    const a = render(<StoryCard place="Hà Nội">{STORY}</StoryCard>).container;
    const b = render(<StoryCard place="Hà Nội">{STORY}</StoryCard>).container;
    const c = render(<StoryCard place="Fès">{STORY}</StoryCard>).container;
    expect(fingerprint(a)).toEqual(fingerprint(b));
    expect(fingerprint(a)).not.toEqual(fingerprint(c));
    expect(fingerprint(a).angle).toMatch(
      /rotate\(calc\(-?\d(\.\d)?deg \* var\(--tilt-scale, 1\)\)\)/,
    );
  });

  it("cuts the sheet with a torn edge, bitten deeper on the left", () => {
    const cutout = (place: string) =>
      (
        render(<StoryCard place={place}>{STORY}</StoryCard>).container.querySelector(
          "aside > div > div",
        ) as HTMLElement
      ).style.clipPath;

    const d = cutout("Hà Nội");
    expect(d).toBe(cutout("Hà Nội")); // same note, same tear
    expect(d).not.toBe(cutout("Fès"));

    // Top edge: "x% Ypx". Left edge: "Xpx y%" — that's where the page left
    // the journal, so it bites deeper there.
    const bites = (re: RegExp) =>
      [...d.matchAll(re)].map((m) => Number(m[1])).filter((n) => !Number.isNaN(n));
    const top = bites(/[\d.]+% ([\d.]+)px/g);
    const left = bites(/(?:^|, )([\d.]+)px [\d.]+%/g);
    expect(top.length).toBeGreaterThan(10);
    expect(left.length).toBeGreaterThan(5);
    expect(Math.max(...top)).toBeLessThanOrEqual(3);
    expect(Math.max(...left)).toBeGreaterThan(3);
  });

  it("lets an explicit `tilt` override, `0` laying the sheet straight", () => {
    const tilted = render(<StoryCard tilt={-3}>{STORY}</StoryCard>).container;
    expect(tilted.querySelector("aside")?.getAttribute("style")).toContain(
      "rotate(calc(-3deg * var(--tilt-scale, 1)))",
    );
    const straight = render(<StoryCard tilt={0}>{STORY}</StoryCard>).container;
    expect(straight.querySelector("aside")?.getAttribute("style") ?? "").not.toContain("rotate");
  });

  it('crumples "light" by default, "heavy" deeper, not at all if false', () => {
    const light = render(<StoryCard>{STORY}</StoryCard>).container;
    const heavy = render(<StoryCard crumple="heavy">{STORY}</StoryCard>).container;
    const smooth = render(<StoryCard crumple={false}>{STORY}</StoryCard>).container;

    const octaves = (c: Element) => c.querySelector("feTurbulence")?.getAttribute("numOctaves");
    expect(Number(octaves(heavy))).toBeGreaterThan(Number(octaves(light)));
    expect(smooth.querySelector("filter")).toBeNull();
    expect(smooth.querySelector("[aria-hidden='true']")).toBeNull();
  });

  it("references the filter by an identifier valid in CSS", () => {
    const { container } = render(<StoryCard>{STORY}</StoryCard>);
    const id = container.querySelector("filter")?.getAttribute("id") ?? "";
    expect(id).toMatch(/^sc[a-zA-Z0-9]+$/);
    // CSSOM serializes a url() quoted, as browsers do: the value was parsed, not just kept.
    const crumple = container.querySelector<HTMLElement>("[style*=filter]");
    expect(crumple?.style.filter).toBe(`url("#${id}")`);
  });

  it("puts no fastener by default, tape at the top otherwise", () => {
    expect(
      render(<StoryCard>{STORY}</StoryCard>).container.querySelector("[data-attach]"),
    ).toBeNull();
    const { container } = render(<StoryCard attach="tape">{STORY}</StoryCard>);
    const tape = container.querySelector('[data-attach="tape"]');
    expect(tape?.getAttribute("data-at")).toBe("top");
    // Outside the cut-out sheet, otherwise the tear would clip it.
    expect(tape?.parentElement?.tagName).toBe("ASIDE");
    expect(tape?.getAttribute("aria-hidden")).toBe("true");
  });

  it("takes a paperclip, upright at the top left, outside the cut-out sheet", () => {
    const { container } = render(<StoryCard attach="paperclip">{STORY}</StoryCard>);
    const clip = container.querySelector('[data-attach="paperclip"]');
    expect(clip?.getAttribute("data-at")).toBe("top-left");
    const deg = Number(/rotate\((-?[\d.]+)deg\)/.exec(clip?.getAttribute("style") ?? "")?.[1]);
    expect(Math.abs(deg)).toBeLessThanOrEqual(2.5);
    expect(clip?.parentElement?.tagName).toBe("ASIDE");
    expect(clip?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("StoryCard's seed", () => {
  const en = (ui: ReactElement) =>
    render(<I18nextProvider i18n={createUiI18n("en")}>{ui}</I18nextProvider>).container;
  /** Everything random about a note: its creases, its tilt, its tear, its fastener. */
  const fingerprint = (c: Element) => ({
    seed: c.querySelector("feTurbulence")?.getAttribute("seed"),
    angle: c.querySelector("aside")?.getAttribute("style"),
    tear: (c.querySelector("aside > div > div") as HTMLElement).style.clipPath,
    clip: c.querySelector("[data-attach]")?.getAttribute("style"),
  });

  it("tears the same sheet in French and in English, whatever the words", () => {
    const fr = render(
      <StoryCard seed="pho-bo" title="Le bouillon" place="Hà Nội, mars 2026" attach="paperclip">
        {STORY}
      </StoryCard>,
    ).container;
    const english = en(
      <StoryCard seed="pho-bo" title="The broth" place="Hanoi, March 2026" attach="paperclip">
        My first phở, one misty morning on Bát Đàn street.
      </StoryCard>,
    );
    expect(fingerprint(english)).toEqual(fingerprint(fr));
    const other = render(
      <StoryCard seed="bun-cha" title="Le bouillon" place="Hà Nội, mars 2026" attach="paperclip">
        {STORY}
      </StoryCard>,
    ).container;
    expect(fingerprint(other)).not.toEqual(fingerprint(fr));
  });

  it("titles it in English by default, torn as the French default", () => {
    const english = en(<StoryCard place="Hà Nội">{STORY}</StoryCard>);
    expect(english.querySelector("h2")?.textContent).toBe("Travel journal");
    const fr = render(<StoryCard place="Hà Nội">{STORY}</StoryCard>).container;
    expect(fingerprint(english)).toEqual(fingerprint(fr));
  });

  it("keeps today's randomness without a seed", () => {
    const titled = render(
      <StoryCard title="Carnet de route" place="Hà Nội">
        {STORY}
      </StoryCard>,
    );
    const untitled = render(<StoryCard place="Hà Nội">{STORY}</StoryCard>);
    expect(fingerprint(untitled.container)).toEqual(fingerprint(titled.container));
  });
});
