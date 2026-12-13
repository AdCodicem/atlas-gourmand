import { forwardRef } from "react";
import { Link } from "react-router";
import type { LinkComponent, LinkProps } from "@atlas-gourmand/ui";

/**
 * The site's router link, handed to every component by `LinkProvider`: React Router's `Link`, a
 * real `<a href>` that navigates on the client once the component's own `onClick` has had its say,
 * and fetches the next page's data as soon as the reader shows the intent (hover, focus).
 */
export const RouterLink: LinkComponent = forwardRef<HTMLAnchorElement, LinkProps>(
  function RouterLink({ href, ...props }, ref) {
    return <Link ref={ref} to={href} prefetch="intent" {...props} />;
  },
);
