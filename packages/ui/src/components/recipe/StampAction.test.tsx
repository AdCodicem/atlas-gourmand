import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
});
