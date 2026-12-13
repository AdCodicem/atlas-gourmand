import type { Route } from "./+types/conversions";
import { WaitingPage, waitingMeta, type PageHandle } from "../page";

export const handle: PageHandle = { route: { screen: "convert" } };

export const meta: Route.MetaFunction = ({ matches }) => waitingMeta("convert", matches);

/** A waiting page, until its milestone brings the screen. */
export default function Page() {
  return <WaitingPage screen="convert" />;
}
