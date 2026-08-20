import type { RawContentTiersResponse, RawWeaponsResponse } from "@/types/valorant";

// Typed data-access layer for https://valorant-api.com. No API key, no auth —
// this is the only place in the app that knows the third-party response shape.
const API_BASE = "https://valorant-api.com/v1";

// Skin data only changes on patch days, so a long revalidation window keeps
// browsing fast without ever going stale in a way a user would notice.
const REVALIDATE_SECONDS = 86400;

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}?language=en-US`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });

  if (!response.ok) {
    throw new Error(`valorant-api.com request failed (${response.status}): ${path}`);
  }

  return (await response.json()) as T;
}

export function fetchRawWeapons(): Promise<RawWeaponsResponse> {
  return fetchJson<RawWeaponsResponse>("/weapons");
}

export function fetchRawContentTiers(): Promise<RawContentTiersResponse> {
  return fetchJson<RawContentTiersResponse>("/contenttiers");
}
