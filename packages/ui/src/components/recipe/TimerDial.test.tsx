import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createUiI18n } from "../../i18n/i18n";
import { TimerDial } from "./TimerDial";

const field = () => screen.getByRole("textbox", { name: /Temps restant/ });

describe("TimerDial", () => {
  it("opens on the time left, for the step it names", () => {
    render(<TimerDial value={8700} step="Le bouillon" onApply={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Ajuster le minuteur" })).toBeInTheDocument();
    expect(screen.getByText("Le bouillon")).toBeInTheDocument();
    expect(field()).toHaveValue("2:25:00");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "2:25:00");
  });

  it("winds by the minute and the quarter, never below zero", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(<TimerDial value={600} onApply={onApply} onCancel={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "+15 min" }));
    await user.click(screen.getByRole("button", { name: "−1 min" }));
    expect(field()).toHaveValue("24:00");
    await user.click(screen.getByRole("button", { name: "Valider" }));
    expect(onApply).toHaveBeenCalledWith(1440);
  });

  it("disables the minus buttons at zero", async () => {
    const user = userEvent.setup();
    render(<TimerDial value={30} onApply={vi.fn()} onCancel={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "−15 min" }));
    expect(field()).toHaveValue("0:00");
    expect(screen.getByRole("button", { name: "−1 min" })).toBeDisabled();
  });

  it("takes a time typed by hand", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(<TimerDial value={60} onApply={onApply} onCancel={vi.fn()} />);
    await user.clear(field());
    await user.type(field(), "1h30");
    await user.click(screen.getByRole("button", { name: "Valider" }));
    expect(onApply).toHaveBeenCalledWith(5400);
  });

  it("moves a minute per arrow key on the dial", () => {
    render(<TimerDial value={120} onApply={vi.fn()} onCancel={vi.fn()} />);
    fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowUp" });
    fireEvent.keyDown(screen.getByRole("slider"), { key: "PageUp" });
    expect(field()).toHaveValue("18:00");
  });

  it("closes without applying from « Annuler » or the cross", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    const onCancel = vi.fn();
    render(<TimerDial value={60} onApply={onApply} onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: "Annuler" }));
    await user.click(screen.getByRole("button", { name: "Fermer sans changer" }));
    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onApply).not.toHaveBeenCalled();
  });
});

describe("TimerDial in English", () => {
  it("speaks the reader's language and takes a time as English writes it", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    const onCancel = vi.fn();
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <TimerDial value={600} step="The broth" onApply={onApply} onCancel={onCancel} />
      </I18nextProvider>,
    );
    expect(screen.getByRole("heading", { name: "Adjust the timer" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Adjust the minutes" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close without changing" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "+15 min" }));
    const time = screen.getByRole("textbox", { name: "Time left, typed as h:mm:ss" });
    expect(time).toHaveValue("25:00");
    await user.clear(time);
    await user.type(time, "1h 30m");
    await user.click(screen.getByRole("button", { name: "Set" }));
    expect(onApply).toHaveBeenCalledWith(5400);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
