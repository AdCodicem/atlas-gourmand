import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import {
  hasWorldMap,
  registerWorldMap,
  subscribeWorldMap,
  worldMap,
  type WorldCountry,
} from "./geo";
import {
  allSubdivisions,
  registerSubdivisions,
  subscribeSubdivisions,
  type CountrySubdivisions,
} from "./subdivisions";

/*
 * What several pages share, loaded once hydrated (ADR 0017): the world's outlines and the detailed
 * countries' subdivisions are data files the app hands the maps by address; the first map that
 * draws from a registry fetches its file, once per visit, and every map reading that registry
 * draws from it once it is filled. A server render never reads the registries: their server
 * snapshot is empty, so a prerendered map draws its paper, its graticule and its pins, and its
 * hydration agrees.
 */

/** The addresses of the files the maps fetch — what the app built (`…/world-map.json?url`). */
export interface MapDataFiles {
  /** `@atlas-gourmand/ui/world-map.json`'s address: the world's outlines */
  worldMap?: string;
  /** `@atlas-gourmand/ui/subdivisions.json`'s address: the detailed countries' subdivisions */
  subdivisions?: string;
}

export interface MapDataProviderProps extends MapDataFiles {
  children?: ReactNode;
}

const MapDataContext = createContext<MapDataFiles>({});

/**
 * Hands the maps below it the addresses of the files they fetch, once hydrated, when they draw
 * from a registry that is still empty. Without it, a map draws what the registries already hold —
 * what importing `@atlas-gourmand/ui/world-map` or `/subdivisions` registered.
 */
export function MapDataProvider({ worldMap, subdivisions, children }: MapDataProviderProps) {
  return (
    <MapDataContext.Provider value={{ worldMap, subdivisions }}>{children}</MapDataContext.Provider>
  );
}

/** The files asked for, by address: a pending or done fetch, once per visit. */
const requested = new Map<string, Promise<void>>();

/**
 * Fetches `url` once and registers what it holds. A failed fetch — offline, a file a release
 * removed — leaves the registry as it was and forgets the request, so the next map asks again.
 */
export function requestMapData(url: string, register: (data: never) => void): Promise<void> {
  const known = requested.get(url);
  if (known) return known;
  const pending = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`${url}: ${res.status}`);
      return res.json() as Promise<never>;
    })
    .then(register)
    .catch(() => {
      requested.delete(url);
    });
  requested.set(url, pending);
  return pending;
}

const NO_OUTLINES: Readonly<Record<string, WorldCountry>> = {};
const NO_SUBDIVISIONS: Readonly<Record<string, CountrySubdivisions>> = {};
const none = () => NO_OUTLINES;
const noSubdivisions = () => NO_SUBDIVISIONS;

/**
 * The registered outlines, read so that the map follows when they come — empty on a server
 * render. `need`: the map draws from them (it was handed no `outlines`), so it asks for the file
 * when it mounts, if the registry is empty and the app gave its address.
 */
export function useWorldMap(need = true): Readonly<Record<string, WorldCountry>> {
  const { worldMap: url } = useContext(MapDataContext);
  useEffect(() => {
    if (need && url && !hasWorldMap())
      void requestMapData(url, (data: Record<string, WorldCountry>) => registerWorldMap(data));
  }, [need, url]);
  return useSyncExternalStore(subscribeWorldMap, worldMap, none);
}

/**
 * The registered subdivisions, by lowercase ISO 3166-1 code, read so that the map follows when
 * they come — empty on a server render. `need`: the map draws from them, so it asks for the file
 * when it mounts, if the registry is empty and the app gave its address.
 */
export function useSubdivisions(need = true): Readonly<Record<string, CountrySubdivisions>> {
  const { subdivisions: url } = useContext(MapDataContext);
  useEffect(() => {
    if (need && url && !Object.keys(allSubdivisions()).length)
      void requestMapData(url, (data: Record<string, CountrySubdivisions>) =>
        registerSubdivisions(data),
      );
  }, [need, url]);
  return useSyncExternalStore(subscribeSubdivisions, allSubdivisions, noSubdivisions);
}
