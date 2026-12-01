import type { Route } from "./+types/root-redirect";
import { DEFAULT_LANG } from "../paths";

/** `/` is a static page too: it sends the reader to the x-default, French, and nothing else. */
export const meta: Route.MetaFunction = () => [
  { httpEquiv: "refresh", content: `0; url=/${DEFAULT_LANG}/` },
  { name: "robots", content: "noindex" },
];

export default function RootRedirect() {
  return null;
}
