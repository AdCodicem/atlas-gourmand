import type { Route } from "./+types/map";
import { WaitingPage, waitingMeta, type PageHandle } from "../page";

export const handle: PageHandle = { route: { screen: "map" } };

export const meta: Route.MetaFunction = ({ matches }) => waitingMeta("map", matches);

/** A waiting page, until its milestone brings the screen. */
export default function Page() {
  return <WaitingPage screen="map" />;
}
