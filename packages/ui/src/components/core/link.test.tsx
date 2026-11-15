import { forwardRef, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LinkProvider, type LinkComponent, type LinkProps } from "./link";
import { Heading, Section } from "./heading";
import { Tag } from "./Tag";
import { RecipeCard } from "../recipe/RecipeCard";

const card = { title: "Phở bò", countryCode: "VN", country: "Việt Nam", lang: "vi" };

describe("links", () => {
  it("draws a plain anchor without a router", () => {
    render(<RecipeCard {...card} href="/fr/recettes/pho-bo" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/fr/recettes/pho-bo");
  });

  it("draws the router's link when one is provided, which runs onClick first", async () => {
    const go = vi.fn();
    const onClick = vi.fn();
    const RouterLink: LinkComponent = forwardRef<HTMLAnchorElement, LinkProps>(function RouterLink(
      { onClick: own, ...props },
      ref,
    ) {
      return (
        // eslint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- href and content come with the props
        <a
          ref={ref}
          data-router=""
          {...props}
          onClick={(e) => {
            own?.(e);
            if (e.defaultPrevented) return;
            e.preventDefault();
            go(props.href);
          }}
        />
      );
    });
    render(
      <LinkProvider component={RouterLink}>
        <Tag href="/fr/pays/viet-nam" onClick={onClick}>
          Việt Nam
        </Tag>
      </LinkProvider>,
    );
    const link = screen.getByRole("link", { name: "Việt Nam" });
    expect(link).toHaveAttribute("data-router");
    await userEvent.setup().click(link);
    expect(onClick).toHaveBeenCalled();
    expect(go).toHaveBeenCalledWith("/fr/pays/viet-nam");
  });

  it("keeps a card that only acts a button, with no heading inside", () => {
    render(<RecipeCard {...card} onClick={() => {}} />);
    expect(screen.getByRole("button")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).toBeNull();
  });
});

describe("heading levels", () => {
  const levels = () => screen.getAllByRole("heading").map((h) => h.tagName);

  it("starts at h2 outside any section", () => {
    render(<RecipeCard {...card} href="/r" />);
    expect(levels()).toEqual(["H2"]);
  });

  it("goes one deeper per section, a forced level winning", () => {
    const wrap = (children: ReactNode) => <Section>{children}</Section>;
    render(
      <>
        <Heading>Recettes</Heading>
        {wrap(
          <>
            <RecipeCard {...card} href="/r" />
            <RecipeCard {...card} title="Bún chả" href="/r" headingLevel={5} />
            <Section level={2}>
              <Heading>Ailleurs</Heading>
            </Section>
          </>,
        )}
      </>,
    );
    expect(levels()).toEqual(["H2", "H3", "H5", "H2"]);
  });
});

describe("images", () => {
  it("waits for a thumbnail, keeps its room, says what it shows", () => {
    render(
      <RecipeCard
        {...card}
        href="/r"
        image={{ src: "/pho.jpg", width: 640, height: 480 }}
        imageAlt="bol de phở fumant"
      />,
    );
    const img = screen.getByRole("img", { name: "bol de phở fumant" });
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("width", "640");
    expect(img).toHaveAttribute("height", "480");
    expect(img).not.toHaveAttribute("fetchpriority");
  });

  it("fetches the page's main picture at once", () => {
    render(<RecipeCard {...card} href="/r" image="/pho.jpg" imageAlt="bol" priority />);
    const img = screen.getByRole("img", { name: "bol" });
    expect(img).toHaveAttribute("loading", "eager");
    expect(img).toHaveAttribute("fetchpriority", "high");
  });
});
