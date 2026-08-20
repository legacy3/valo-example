"use client";

import { useMemo, useState } from "react";
import { Header } from "@/components/valodex/header";
import { SkinToolbar } from "@/components/valodex/skin-toolbar";
import { SkinGrid } from "@/components/valodex/skin-grid";
import { SkinDetails } from "@/components/valodex/skin-details";
import { CollectionStats } from "@/components/valodex/collection-stats";
import { useCollection } from "@/hooks/use-collection";
import { DEFAULT_FILTERS, filterAndSortSkins, type SkinFilters } from "@/lib/filter-skins";
import type { Skin, SkinTier, Weapon } from "@/types/valorant";

type ValoDexAppProps = {
  skins: Skin[];
  weapons: Weapon[];
  tiers: SkinTier[];
};

function getEmptyMessage(filters: SkinFilters): string {
  const query = filters.search.trim();
  if (query) return `No skins found for "${query}".`;
  if (filters.status === "owned") return "Your collection is empty. Start marking skins you own.";
  if (filters.status === "wishlist") return "Nothing on your wishlist yet.";
  return "No skins match these filters.";
}

export function ValoDexApp({ skins, weapons, tiers }: ValoDexAppProps) {
  const [filters, setFilters] = useState<SkinFilters>(DEFAULT_FILTERS);
  const [selectedSkinId, setSelectedSkinId] = useState<string | null>(null);

  const { ownedSkinIds, wishlistSkinIds, toggleOwned, toggleWishlist, isOwned, isWishlisted } =
    useCollection();

  const updateFilters = (patch: Partial<SkinFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  // Filtering/sorting ~1300 skins on every keystroke is real work worth memoizing.
  const visibleSkins = useMemo(
    () => filterAndSortSkins(skins, filters, isOwned, isWishlisted),
    [skins, filters, isOwned, isWishlisted]
  );

  const selectedSkin = selectedSkinId ? (skins.find((skin) => skin.id === selectedSkinId) ?? null) : null;
  const completionPercent = skins.length > 0 ? Math.round((ownedSkinIds.length / skins.length) * 100) : 0;

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        ownedCount={ownedSkinIds.length}
        wishlistCount={wishlistSkinIds.length}
        completionPercent={completionPercent}
        skins={skins}
        ownedSkinIds={ownedSkinIds}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 sm:px-6">
        <SkinToolbar filters={filters} onFiltersChange={updateFilters} weapons={weapons} tiers={tiers} />

        <CollectionStats
          ownedCount={ownedSkinIds.length}
          wishlistCount={wishlistSkinIds.length}
          totalCount={skins.length}
          completionPercent={completionPercent}
        />

        <SkinGrid
          skins={visibleSkins}
          emptyMessage={getEmptyMessage(filters)}
          isOwned={isOwned}
          isWishlisted={isWishlisted}
          onToggleOwned={toggleOwned}
          onToggleWishlist={toggleWishlist}
          onOpenDetails={(skin) => setSelectedSkinId(skin.id)}
        />
      </main>

      <SkinDetails
        skin={selectedSkin}
        open={selectedSkinId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedSkinId(null);
        }}
        owned={selectedSkin ? isOwned(selectedSkin.id) : false}
        wishlisted={selectedSkin ? isWishlisted(selectedSkin.id) : false}
        onToggleOwned={() => selectedSkin && toggleOwned(selectedSkin.id)}
        onToggleWishlist={() => selectedSkin && toggleWishlist(selectedSkin.id)}
      />
    </div>
  );
}
