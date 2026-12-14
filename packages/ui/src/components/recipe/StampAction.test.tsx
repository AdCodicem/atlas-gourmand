import type { ReactElement } from "react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createUiI18n } from "../../i18n/i18n";
import { StampAction } from "./StampAction";

const PLACE = { countryCode: "VN", country: "Việt Nam", region: "Hanoï" };

describe("StampAction", () => {
  it("keeps the slot empty as long as the journal isn't stamped", () => {
    render(<StampAction {...PLACE} />);
    expect(screen.getByRole("button", { name: /Tamponner mon carnet/ })).toBeInTheDocument();
    expect(screen.getByText("Tu l'as faite ?")).toBeInTheDocument();
    // The stamp is indeed in the DOM — it carves out its place there — but outside
    // the accessibility tree: nothing has been earned yet.
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByText(/goûtée le/)).not.toBeInTheDocument();
  });

  it("lands the stamp on click, writes the date and doesn't offer the gesture again", async () => {
    const user = userEvent.setup();
    const onStamp = vi.fn();
    render(<StampAction {...PLACE} onStamp={onStamp} />);

    await user.click(screen.getByRole("button", { name: /Tamponner mon carnet/ }));

    expect(onStamp).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("img", { name: "Tampon Việt Nam, Hanoï" })).toBeInTheDocument();
    expect(await screen.findByText(/^goûtée le /)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Tamponner mon carnet/ })).not.toBeInTheDocument();
    expect(screen.queryByText("Tu l'as faite ?")).not.toBeInTheDocument();
  });

  it("when controlled, waits for the parent's decision", async () => {
    const user = userEvent.setup();
    const onStamp = vi.fn();
    render(<StampAction {...PLACE} stamped={false} onStamp={onStamp} />);

    await user.click(screen.getByRole("button", { name: /Tamponner mon carnet/ }));

    expect(onStamp).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /Tamponner mon carnet/ })).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("reopened already stamped, shows the stamp in place without replaying the strike", () => {
    render(<StampAction {...PLACE} stamped note="goûtée le 4 septembre 2026" />);
    expect(screen.getByRole("img", { name: "Tampon Việt Nam, Hanoï" })).toBeInTheDocument();
    // No withdrawal to animate: the annotation is there from the first render.
    expect(screen.getByText("goûtée le 4 septembre 2026")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows in place a stamp the parent learns of once mounted, without the strike", () => {
    // A page drawn before its journal is read — the site's, read from the device once hydrated.
    const { rerender } = render(<StampAction {...PLACE} stamped={false} />);
    expect(screen.getByRole("button", { name: /Tamponner mon carnet/ })).toBeInTheDocument();
    rerender(<StampAction {...PLACE} stamped note="2026-09-04" />);
    // No prompt withdrawing: the annotation is there at once, as on a page reopened.
    expect(screen.getByText("goûtée le 4 septembre 2026")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("writes a day given as a date, or as an ISO day, in French", () => {
    const { unmount } = render(<StampAction {...PLACE} stamped note="2026-09-04" />);
    expect(screen.getByText("goûtée le 4 septembre 2026")).toBeInTheDocument();
    unmount();
    render(<StampAction {...PLACE} stamped note={new Date(2026, 8, 4)} />);
    expect(screen.getByText("goûtée le 4 septembre 2026")).toBeInTheDocument();
  });
});

describe("StampAction in English", () => {
  const en = (ui: ReactElement) =>
    render(<I18nextProvider i18n={createUiI18n("en")}>{ui}</I18nextProvider>);

  it("asks, offers the gesture and writes the day in English", async () => {
    const user = userEvent.setup();
    en(<StampAction {...PLACE} />);
    expect(screen.getByText("Did you make it?")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Stamp my journal/ }));
    expect(await screen.findByText(/^tasted on [A-Z][a-z]+ \d{1,2}, \d{4}$/)).toBeInTheDocument();
  });

  it("formats a day given as an ISO day or a date, and keeps a worded note as is", () => {
    const { unmount } = en(<StampAction {...PLACE} stamped note="2026-09-04" />);
    expect(screen.getByText("tasted on September 4, 2026")).toBeInTheDocument();
    unmount();
    const again = en(<StampAction {...PLACE} stamped note={new Date(2026, 8, 4)} />);
    expect(screen.getByText("tasted on September 4, 2026")).toBeInTheDocument();
    again.unmount();
    en(<StampAction {...PLACE} stamped note="first tasted in Hanoi" />);
    expect(screen.getByText("first tasted in Hanoi")).toBeInTheDocument();
  });

  it("hides the prompt when given an empty one", () => {
    en(<StampAction {...PLACE} prompt="" />);
    expect(screen.queryByText("Did you make it?")).not.toBeInTheDocument();
  });
});
