import type { Route } from "./+types/explore";
import { WaitingPage, waitingMeta, type PageHandle } from "../page";

export const handle: PageHandle = { route: { screen: "explore" } };

export const meta: Route.MetaFunction = ({ matches }) => waitingMeta("explore", matches);

/** A waiting page, until its milestone brings the screen. */
export default function Page() {
  return <WaitingPage screen="explore" />;
}
