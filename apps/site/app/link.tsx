import { forwardRef } from "react";
import { Link } from "react-router";
import type { LinkComponent, LinkProps } from "@atlas-gourmand/ui";

/**
 * The site's router link, handed to every component by `LinkProvider`: React Router's `Link`, a
 * real `<a href>` that navigates on the client once the component's own `onClick` has had its say.
 *
 * No prefetch: with `ssr: false`, React Router's prefetch asks for `<path>.data?_routes=…` (the
 * root's `shouldRevalidate` opts it out) while the navigation asks for `<path>.data` — a static
 * host serves the whole file to both, so a prefetched page was downloaded twice
 * (`pnpm test:site` counts them).
 */
export const RouterLink: LinkComponent = forwardRef<HTMLAnchorElement, LinkProps>(
  function RouterLink({ href, ...props }, ref) {
    return <Link ref={ref} to={href} {...props} />;
  },
);
