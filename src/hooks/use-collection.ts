"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "valodex:collection";

type CollectionState = {
  ownedSkinIds: string[];
  wishlistSkinIds: string[];
};

const EMPTY_STATE: CollectionState = { ownedSkinIds: [], wishlistSkinIds: [] };

function readFromStorage(): CollectionState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<CollectionState>;
    return {
      ownedSkinIds: Array.isArray(parsed.ownedSkinIds) ? parsed.ownedSkinIds : [],
      wishlistSkinIds: Array.isArray(parsed.wishlistSkinIds) ? parsed.wishlistSkinIds : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

// A minimal external store wrapping localStorage. useSyncExternalStore is the
// React-native way to read an outside data source: it hands back a fixed
// snapshot during server rendering (never touching `window`) and only reads
// the real value once mounted in the browser, so hydration never mismatches.
let snapshot: CollectionState = EMPTY_STATE;
let hasLoaded = false;
const listeners = new Set<() => void>();

function getSnapshot(): CollectionState {
  if (!hasLoaded) {
    snapshot = readFromStorage();
    hasLoaded = true;
  }
  return snapshot;
}

function getServerSnapshot(): CollectionState {
  return EMPTY_STATE;
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  return () => listeners.delete(onStoreChange);
}

function commit(next: CollectionState) {
  snapshot = next;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

/**
 * Local-only collection state (owned + wishlisted skin IDs), synced with
 * localStorage. Only stable IDs are stored — never full skin objects.
 */
export function useCollection() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Membership checks happen for every card on every render, so converting
  // the stored arrays to Sets once per change avoids O(n) lookups per card.
  const ownedSet = useMemo(() => new Set(state.ownedSkinIds), [state.ownedSkinIds]);
  const wishlistSet = useMemo(() => new Set(state.wishlistSkinIds), [state.wishlistSkinIds]);

  const toggleOwned = useCallback((id: string) => {
    const current = getSnapshot();
    const nowOwned = !current.ownedSkinIds.includes(id);
    commit({
      ownedSkinIds: nowOwned
        ? [...current.ownedSkinIds, id]
        : current.ownedSkinIds.filter((skinId) => skinId !== id),
      // Owning a skin means it's no longer something to wish for.
      wishlistSkinIds: nowOwned
        ? current.wishlistSkinIds.filter((skinId) => skinId !== id)
        : current.wishlistSkinIds,
    });
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    const current = getSnapshot();
    commit({
      ...current,
      wishlistSkinIds: current.wishlistSkinIds.includes(id)
        ? current.wishlistSkinIds.filter((skinId) => skinId !== id)
        : [...current.wishlistSkinIds, id],
    });
  }, []);

  const isOwned = useCallback((id: string) => ownedSet.has(id), [ownedSet]);
  const isWishlisted = useCallback((id: string) => wishlistSet.has(id), [wishlistSet]);

  return {
    ownedSkinIds: state.ownedSkinIds,
    wishlistSkinIds: state.wishlistSkinIds,
    toggleOwned,
    toggleWishlist,
    isOwned,
    isWishlisted,
  };
}
