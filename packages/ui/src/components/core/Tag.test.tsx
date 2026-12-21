import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Tag } from "./Tag";

describe("Tag", () => {
  it("says a filter's selection when it is a button", () => {
    render(
      <>
        <Tag selected onClick={() => {}}>
          Tous
        </Tag>
        <Tag selected={false} onClick={() => {}}>
          Maghreb
        </Tag>
      </>,
    );
    expect(screen.getByRole("button", { name: "Tous" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Maghreb" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("makes no toggle of a button without a selection, nor of a link or a label", () => {
    render(
      <>
        <Tag onClick={() => {}}>Revenir au monde</Tag>
        <Tag href="/fr/explorer" selected>
          Explorer
        </Tag>
        <Tag selected>Végétarien</Tag>
      </>,
    );
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-pressed");
    expect(screen.getByRole("link")).not.toHaveAttribute("aria-pressed");
    expect(screen.getByText("Végétarien")).not.toHaveAttribute("aria-pressed");
  });
});
