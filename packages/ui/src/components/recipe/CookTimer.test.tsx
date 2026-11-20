import type { ReactElement } from "react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createUiI18n } from "../../i18n/i18n";
import { CookTimer } from "./CookTimer";

describe("CookTimer", () => {
  it("reads the countdown and offers pause, reset and stop while it runs", () => {
    render(<CookTimer label="Le bouillon" remaining={9667} duration={10800} status="running" />);
    expect(screen.getByRole("group", { name: "Minuteur : Le bouillon" })).toBeInTheDocument();
    expect(screen.getByText("2:41:07")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mettre en pause" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remettre le minuteur à zéro" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Arrêter le minuteur" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Encore 1 minute" })).not.toBeInTheDocument();
  });

  it("resumes a paused timer from the same slot", async () => {
    const user = userEvent.setup();
    const onResume = vi.fn();
    render(<CookTimer remaining={45} duration={60} status="paused" onResume={onResume} />);
    await user.click(screen.getByRole("button", { name: "Reprendre" }));
    expect(onResume).toHaveBeenCalledTimes(1);
  });

  it("offers one more minute in that slot once it rings, and reads 0:00", async () => {
    const user = userEvent.setup();
    const onSnooze = vi.fn();
    const onStop = vi.fn();
    render(
      <CookTimer
        label="Les nouilles"
        remaining={0}
        duration={30}
        status="ringing"
        onSnooze={onSnooze}
        onStop={onStop}
      />,
    );
    expect(screen.getByText("0:00")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mettre en pause" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Encore 1 minute" }));
    await user.click(screen.getByRole("button", { name: "Arrêter le minuteur" }));
    expect(onSnooze).toHaveBeenCalledTimes(1);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("makes the countdown a button when the parent can adjust it", async () => {
    const user = userEvent.setup();
    const onAdjust = vi.fn();
    render(<CookTimer remaining={90} duration={180} status="running" onAdjust={onAdjust} />);
    await user.click(screen.getByRole("button", { name: "Ajuster le minuteur, 1:30" }));
    expect(onAdjust).toHaveBeenCalledTimes(1);
  });

  it("leaves the step's name to the step when inline", () => {
    render(
      <CookTimer
        variant="inline"
        label="Le bouillon"
        remaining={60}
        duration={60}
        status="paused"
      />,
    );
    expect(screen.queryByText("Le bouillon")).not.toBeInTheDocument();
  });
});

describe("CookTimer in English", () => {
  const en = (ui: ReactElement) =>
    render(<I18nextProvider i18n={createUiI18n("en")}>{ui}</I18nextProvider>);

  it("names its group and its controls in the reader's language", () => {
    en(
      <CookTimer
        label="The broth"
        remaining={90}
        duration={180}
        status="running"
        onAdjust={vi.fn()}
      />,
    );
    expect(screen.getByRole("group", { name: "Timer: The broth" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Adjust the timer, 1:30" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset the timer" })).toHaveAttribute(
      "title",
      "Reset",
    );
    expect(screen.getByRole("button", { name: "Stop the timer" })).toBeInTheDocument();
  });

  it("offers one more minute once it rings, and resumes when paused", () => {
    const { unmount } = en(<CookTimer remaining={0} duration={30} status="ringing" />);
    expect(screen.getByRole("button", { name: "One more minute" })).toHaveTextContent("+1");
    expect(screen.getByRole("group", { name: "Timer" })).toBeInTheDocument();
    unmount();
    en(<CookTimer remaining={45} duration={60} status="paused" />);
    expect(screen.getByRole("button", { name: "Resume" })).toBeInTheDocument();
  });
});
