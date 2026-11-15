import { useEffect, useLayoutEffect } from "react";

/**
 * `useLayoutEffect` in the browser, `useEffect` on the server — where neither runs, but React 18
 * warns about the first. A component that measures before paint uses this one, so a page built
 * ahead of time renders without a warning and the browser still measures before it paints.
 */
export const useBrowserLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;
