import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StampAction } from "./StampAction";

const PLACE = { country: "Việt Nam", region: "Hanoï" };

describe("StampAction", () => {
  it("garde l'emplacement vide tant que le carnet n'est pas tamponné", () => {
    render(<StampAction {...PLACE} />);
    expect(screen.getByRole("button", { name: /Tamponner mon carnet/ })).toBeInTheDocument();
    expect(screen.getByText("Tu l'as faite ?")).toBeInTheDocument();
    // Le tampon est bien dans le DOM — il y creuse sa place — mais hors de
    // l'arbre d'accessibilité : rien n'est encore gagné.
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByText(/goûtée le/)).not.toBeInTheDocument();
  });

  it("pose le tampon au clic, écrit la date et ne repropose pas le geste", async () => {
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

  it("piloté, il attend la décision du parent", async () => {
    const user = userEvent.setup();
    const onStamp = vi.fn();
    render(<StampAction {...PLACE} stamped={false} onStamp={onStamp} />);

    await user.click(screen.getByRole("button", { name: /Tamponner mon carnet/ }));

    expect(onStamp).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /Tamponner mon carnet/ })).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("rouvert déjà tamponné, il montre le tampon posé sans rejouer la frappe", () => {
    render(<StampAction {...PLACE} stamped note="goûtée le 4 septembre 2026" />);
    expect(screen.getByRole("img", { name: "Tampon Việt Nam, Hanoï" })).toBeInTheDocument();
    // Pas de retrait à animer : l'annotation est là dès le premier rendu.
    expect(screen.getByText("goûtée le 4 septembre 2026")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
