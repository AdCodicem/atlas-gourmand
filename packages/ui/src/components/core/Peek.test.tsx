import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { Peek, PeekCard, type PeekSheet } from "./Peek";

const NGO_GAI: PeekSheet = {
  heading: "Encyclopédie · herbe",
  reference: "n° 027",
  name: "Ngò gai",
  lang: "vi",
  lede: "La coriandre longue.",
  rows: [
    { label: "À défaut", value: "la coriandre, en doublant la dose" },
    { label: "Où le trouver", value: "épiceries asiatiques et antillaises, au frais" },
  ],
};

const DAM_TOI: PeekSheet = {
  kind: "preparation",
  heading: "Carnet · recette de base",
  reference: "Việt Nam",
  name: "Dấm tỏi",
  lang: "vi",
  imageNote: "bocal d'ail au vinaigre",
  rows: [{ label: "Se garde", value: "un mois au frais, bocal fermé" }],
};

/** A finger's tap. jsdom has no PointerEvent: a mouse event wears the pointer type React reads. */
function tap(el: Element) {
  for (const type of ["pointerdown", "pointerup"]) {
    const press = new MouseEvent(type, { bubbles: true });
    Object.defineProperty(press, "pointerType", { value: "touch" });
    fireEvent(el, press);
  }
  fireEvent.click(el, { detail: 1 });
}

describe("Peek", () => {
  it("takes the card out when the pointer stops on the word, and puts it back when it leaves", async () => {
    const user = userEvent.setup();
    render(
      <p>
        Une poignée de{" "}
        <Peek {...NGO_GAI} onOpen={vi.fn()}>
          ngò gai
        </Peek>
        .
      </p>,
    );
    const word = screen.getByRole("button", { name: "ngò gai" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(word).toHaveAttribute("aria-expanded", "false");

    await user.hover(word);
    const card = await screen.findByRole("dialog", { name: "Aperçu : Ngò gai" });
    expect(card).toHaveTextContent("Encyclopédie · herbe");
    expect(card).toHaveTextContent("n° 027");
    expect(card).toHaveTextContent("la coriandre, en doublant la dose");
    expect(screen.getByText("Ngò gai")).toHaveAttribute("lang", "vi");
    expect(word).toHaveAttribute("aria-expanded", "true");

    await user.unhover(word);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("opens on keyboard focus and closes on Escape, the word keeping the focus", async () => {
    const user = userEvent.setup();
    render(
      <Peek {...NGO_GAI} onOpen={vi.fn()}>
        ngò gai
      </Peek>,
    );
    await user.tab();
    expect(screen.getByRole("dialog", { name: "Aperçu : Ngò gai" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ngò gai" })).toHaveFocus();
  });

  it("goes back when the page scrolls, but follows its word while that word holds the focus", async () => {
    const user = userEvent.setup();
    render(
      <Peek {...NGO_GAI} onOpen={vi.fn()}>
        ngò gai
      </Peek>,
    );
    const word = screen.getByRole("button", { name: "ngò gai" });
    // The keyboard's focus scrolls the page to the word: the card stays out, by its word.
    await user.tab();
    fireEvent.scroll(window);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    // A mouse's card goes back on the first scroll.
    await user.keyboard("{Escape}");
    word.blur();
    await user.hover(word);
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    fireEvent.scroll(window);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("still goes to the page on a mouse click, and on Enter", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <Peek {...NGO_GAI} onOpen={onOpen}>
        ngò gai
      </Peek>,
    );
    await user.click(screen.getByRole("button", { name: "ngò gai" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(onOpen).toHaveBeenCalledTimes(2);
  });

  it("opens the card on a finger's first tap, and leaves the page to the card's link", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <Peek {...NGO_GAI} onOpen={onOpen}>
        ngò gai
      </Peek>,
    );
    const word = screen.getByRole("button", { name: "ngò gai" });
    tap(word);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(onOpen).not.toHaveBeenCalled();
    // a second tap on the word puts the card back
    tap(word);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    tap(word);

    await user.click(screen.getByRole("button", { name: "Voir la fiche" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens on a tap whose focus comes once the finger is lifted, as a phone's browser does", () => {
    render(
      <Peek {...NGO_GAI} onOpen={vi.fn()}>
        ngò gai
      </Peek>,
    );
    const word = screen.getByRole("button", { name: "ngò gai" });
    for (const type of ["pointerdown", "pointerup"]) {
      const press = new MouseEvent(type, { bubbles: true });
      Object.defineProperty(press, "pointerType", { value: "touch" });
      fireEvent(word, press);
    }
    fireEvent.focus(word);
    fireEvent.click(word, { detail: 1 });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("puts the card back when something else is pressed", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Peek {...NGO_GAI} onOpen={vi.fn()}>
          ngò gai
        </Peek>
        <button type="button">ailleurs</button>
      </>,
    );
    await user.tab();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "ailleurs" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps a single card out at a time", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Peek {...NGO_GAI} onOpen={vi.fn()}>
          ngò gai
        </Peek>
        <Peek {...DAM_TOI} href="#dam-toi">
          dấm tỏi
        </Peek>
      </>,
    );
    await user.tab();
    expect(screen.getByRole("dialog", { name: "Aperçu : Ngò gai" })).toBeInTheDocument();
    await user.tab();
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("dialog", { name: "Aperçu : Dấm tỏi" })).toBeInTheDocument();
  });

  it("writes a preparation as a link to its recipe, with the striped sketch for want of a picture", async () => {
    const user = userEvent.setup();
    render(
      <Peek {...DAM_TOI} href="#dam-toi">
        dấm tỏi
      </Peek>,
    );
    expect(screen.getByRole("link", { name: "dấm tỏi" })).toHaveAttribute("href", "#dam-toi");
    await user.tab();
    expect(screen.getByRole("link", { name: "Voir la recette" })).toHaveAttribute(
      "href",
      "#dam-toi",
    );
    expect(screen.getByText("[croquis : bocal d'ail au vinaigre]")).toBeInTheDocument();
  });

  it("only shows and hides the card when there is no page to go to", async () => {
    const user = userEvent.setup();
    render(<Peek {...NGO_GAI}>ngò gai</Peek>);
    const word = screen.getByRole("button", { name: "ngò gai" });
    await user.click(word);
    const card = screen.getByRole("dialog");
    expect(card).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Voir la fiche" })).not.toBeInTheDocument();
    await user.click(word);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  describe("on an English page", () => {
    const english = (peek: ReactElement) =>
      render(<I18nextProvider i18n={createUiI18n("en")}>{peek}</I18nextProvider>);

    it("names the card, its link and its sketch in English", async () => {
      const user = userEvent.setup();
      english(
        <Peek {...NGO_GAI} heading="Encyclopedia · herb" onOpen={vi.fn()}>
          culantro
        </Peek>,
      );
      await user.tab();
      expect(screen.getByRole("dialog", { name: "Preview: Ngò gai" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "See the entry" })).toBeInTheDocument();
      expect(screen.getByText("[sketch: Ngò gai]")).toBeInTheDocument();
    });

    it("leads a preparation to its recipe", async () => {
      const user = userEvent.setup();
      english(
        <Peek
          {...DAM_TOI}
          heading="Journal · base recipe"
          imageNote="jar of garlic in vinegar"
          href="#dam-toi"
        >
          dấm tỏi
        </Peek>,
      );
      await user.tab();
      expect(screen.getByRole("dialog", { name: "Preview: Dấm tỏi" })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "See the recipe" })).toHaveAttribute(
        "href",
        "#dam-toi",
      );
      expect(screen.getByText("[sketch: jar of garlic in vinegar]")).toBeInTheDocument();
    });

    it("names the sign alone after what it shows", () => {
      english(<Peek variant="icon" {...NGO_GAI} onOpen={vi.fn()} />);
      expect(screen.getByRole("button", { name: "Preview: Ngò gai" })).toBeInTheDocument();
    });
  });

  it("stands as a sign alone at the end of a line, named for what it shows", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <Peek variant="icon" label="Aperçu et adresses : ngò gai" {...NGO_GAI} onOpen={onOpen} />,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Aperçu et adresses : ngò gai" })).toHaveFocus();
    expect(screen.getByRole("dialog", { name: "Aperçu : Ngò gai" })).toBeInTheDocument();
  });
});

describe("PeekCard", () => {
  it("lies on the page with a tilt that never changes for a given name", () => {
    const { container, rerender } = render(<PeekCard {...NGO_GAI} />);
    const tilt = (container.firstChild as HTMLElement).style.transform;
    expect(tilt).toMatch(/^rotate\(calc\(-?\d/);
    rerender(<PeekCard {...NGO_GAI} lede="La coriandre longue, en plus fort." />);
    expect((container.firstChild as HTMLElement).style.transform).toBe(tilt);
    rerender(<PeekCard {...NGO_GAI} tilt={-3} />);
    expect((container.firstChild as HTMLElement).style.transform).toBe(
      "rotate(calc(-3deg * var(--tilt-scale, 1)))",
    );
  });

  it("leans by its seed alone, whatever language its name is written in", () => {
    const tilt = (el: ReactElement) =>
      (render(el).container.firstChild as HTMLElement).style.transform;
    const french = tilt(<PeekCard {...NGO_GAI} name="Coriandre longue" seed="culantro" />);
    const english = tilt(
      <I18nextProvider i18n={createUiI18n("en")}>
        <PeekCard {...NGO_GAI} name="Culantro" heading="Encyclopedia · herb" seed="culantro" />
      </I18nextProvider>,
    );
    expect(french).toMatch(/^rotate\(calc\(-?\d/);
    expect(english).toBe(french);
    // The seed is the only input: without it, the name decides.
    expect(tilt(<PeekCard {...NGO_GAI} name="Culantro" />)).not.toBe(
      tilt(<PeekCard {...NGO_GAI} name="Coriandre longue" />),
    );
  });

  it("carries no link without a page to go to", () => {
    render(<PeekCard {...NGO_GAI} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("lays a gesture's drawing in the square frame, or across the card when it is long", () => {
    const gesture: PeekSheet = {
      kind: "technique",
      heading: "Encyclopédie · couper",
      name: "Julienne",
      rows: [
        { label: "Outil", value: "un couteau d'office" },
        { label: "Mesure", value: "2 mm de côté, 5 cm de long" },
      ],
    };
    const drawing = <svg role="img" aria-label="Bâtonnet" />;
    const { container, rerender } = render(<PeekCard {...gesture} visual={drawing} />);
    expect(screen.getByRole("img", { name: "Bâtonnet" }).parentElement?.className).toMatch(
      /visual/,
    );
    expect(container.textContent).not.toContain("[croquis");
    rerender(<PeekCard {...gesture} visual={drawing} visualWide />);
    expect(screen.getByRole("img", { name: "Bâtonnet" }).parentElement?.className).toMatch(/band/);
    expect(screen.getByText("Outil")).toBeInTheDocument();
  });
});
