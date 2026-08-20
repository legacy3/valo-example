"use client";

import { useSyncExternalStore } from "react";

// Mirrors the grid-cols-* breakpoints on the skin grid (sm/md/lg/xl at
// Tailwind's default 640/768/1024/1280px) so the virtualizer can group skins
// into rows the same way CSS would.
const BREAKPOINTS: { query: string; columns: number }[] = [
  { query: "(min-width: 1280px)", columns: 6 },
  { query: "(min-width: 1024px)", columns: 5 },
  { query: "(min-width: 768px)", columns: 4 },
  { query: "(min-width: 640px)", columns: 3 },
];

function getColumns(): number {
  for (const { query, columns } of BREAKPOINTS) {
    if (window.matchMedia(query).matches) return columns;
  }
  return 2;
}

function getServerColumns(): number {
  return 2;
}

function subscribe(onChange: () => void) {
  const mediaQueries = BREAKPOINTS.map(({ query }) => window.matchMedia(query));
  mediaQueries.forEach((mq) => mq.addEventListener("change", onChange));
  return () => mediaQueries.forEach((mq) => mq.removeEventListener("change", onChange));
}

export function useGridColumns(): number {
  return useSyncExternalStore(subscribe, getColumns, getServerColumns);
}
