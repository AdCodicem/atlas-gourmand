import { render } from "@testing-library/react";
import type { ReactElement } from "react";

/**
 * What a map draws in the browser, its identifiers numbered in order of appearance: a map reads
 * the registries on the client only (their server snapshot is empty), and `useId` counts across
 * the roots a test mounts.
 */
export function clientMarkup(element: ReactElement): string {
  const { container, unmount } = render(element);
  let html = container.innerHTML;
  unmount();
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  ids.forEach((id, i) => {
    for (const [from, to] of [
      [`id="${id}"`, `id="#${i}"`],
      [`#${id})`, `#${i})`],
      [`#${id}&quot;`, `#${i}&quot;`],
    ])
      html = html.split(from).join(to);
  });
  return html;
}
