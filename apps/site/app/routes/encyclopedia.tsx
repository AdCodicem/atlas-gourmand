import type { Route } from "./+types/encyclopedia";
import { WaitingPage, waitingMeta, type PageHandle } from "../page";

export const handle: PageHandle = { route: { screen: "encyclopedia" } };

export const meta: Route.MetaFunction = ({ matches }) => waitingMeta("encyclopedia", matches);

/** A waiting page, until its milestone brings the screen. */
export default function Page() {
  return <WaitingPage screen="encyclopedia" />;
}
