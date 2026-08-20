import type { Skin } from "@/types/valorant";

export type CollectionStatusFilter = "all" | "owned" | "wishlist" | "not-owned";

export type SortOption = "name-asc" | "name-desc" | "weapon" | "owned-first";

export type SkinFilters = {
  search: string;
  weaponId: string | null; // null = All Weapons
  tierId: string | null; // null = All Tiers
  status: CollectionStatusFilter;
  hideOwned: boolean;
  sort: SortOption;
};

export const DEFAULT_FILTERS: SkinFilters = {
  search: "",
  weaponId: null,
  tierId: null,
  status: "all",
  hideOwned: false,
  sort: "name-asc",
};

/**
 * Pure filter + sort over the full skin list. Kept out of components so the
 * filtered list can be derived with useMemo instead of stored as its own state.
 */
export function filterAndSortSkins(
  skins: Skin[],
  filters: SkinFilters,
  isOwned: (id: string) => boolean,
  isWishlisted: (id: string) => boolean
): Skin[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = skins.filter((skin) => {
    if (query && !skin.name.toLowerCase().includes(query)) return false;
    if (filters.weaponId && skin.weaponId !== filters.weaponId) return false;
    if (filters.tierId && skin.tier?.id !== filters.tierId) return false;

    const owned = isOwned(skin.id);
    if (filters.hideOwned && owned) return false;

    if (filters.status === "owned" && !owned) return false;
    if (filters.status === "not-owned" && owned) return false;
    if (filters.status === "wishlist" && !isWishlisted(skin.id)) return false;

    return true;
  });

  return filtered.sort((a, b) => {
    switch (filters.sort) {
      case "name-desc":
        return b.name.localeCompare(a.name);
      case "weapon":
        return a.weaponName.localeCompare(b.weaponName) || a.name.localeCompare(b.name);
      case "owned-first": {
        const aOwned = isOwned(a.id);
        const bOwned = isOwned(b.id);
        if (aOwned !== bOwned) return aOwned ? -1 : 1;
        return a.name.localeCompare(b.name);
      }
      case "name-asc":
      default:
        return a.name.localeCompare(b.name);
    }
  });
}
