"use client";

import { useEffect, useRef, useState } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import { SkinCard } from "@/components/valodex/skin-card";
import { EmptyState } from "@/components/valodex/empty-state";
import { useGridColumns } from "@/hooks/use-grid-columns";
import type { Skin } from "@/types/valorant";

// A rough guess for row height (image + name/weapon text). The virtualizer
// measures the real height of each row once it renders and corrects itself,
// so this only affects the very first paint.
const ESTIMATED_ROW_HEIGHT = 250;
const GRID_COLUMN_CLASSES = "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6";

type SkinGridProps = {
  skins: Skin[];
  emptyMessage: string;
  isOwned: (id: string) => boolean;
  isWishlisted: (id: string) => boolean;
  onToggleOwned: (id: string) => void;
  onToggleWishlist: (id: string) => void;
  onOpenDetails: (skin: Skin) => void;
};

export function SkinGrid({
  skins,
  emptyMessage,
  isOwned,
  isWishlisted,
  onToggleOwned,
  onToggleWishlist,
  onOpenDetails,
}: SkinGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const columns = useGridColumns();
  const rowCount = Math.ceil(skins.length / columns);

  // The window virtualizer positions rows using window scrollY, but the grid
  // doesn't start at the top of the page (header/toolbar sit above it), so
  // its offset from the page top has to be measured after mount, not read
  // from the ref during render.
  const [scrollMargin, setScrollMargin] = useState(0);
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const updateScrollMargin = () => setScrollMargin(node.offsetTop);
    updateScrollMargin();
    window.addEventListener("resize", updateScrollMargin);
    return () => window.removeEventListener("resize", updateScrollMargin);
  }, []);

  // The grid can hold well over a thousand skins, so only rows scrolled into
  // (or near) view are ever mounted — the rest exist only as scroll height.
  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => ESTIMATED_ROW_HEIGHT,
    overscan: 4,
    scrollMargin,
  });

  if (skins.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div
      ref={containerRef}
      className="relative py-4"
      style={{ height: virtualizer.getTotalSize() }}
    >
      {virtualizer.getVirtualItems().map((virtualRow) => {
        const start = virtualRow.index * columns;
        const rowSkins = skins.slice(start, start + columns);

        return (
          <div
            key={virtualRow.key}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
            className={`absolute top-0 left-0 grid w-full gap-3 pb-3 ${GRID_COLUMN_CLASSES}`}
            style={{ transform: `translateY(${virtualRow.start - virtualizer.options.scrollMargin}px)` }}
          >
            {rowSkins.map((skin) => (
              <SkinCard
                key={skin.id}
                skin={skin}
                owned={isOwned(skin.id)}
                wishlisted={isWishlisted(skin.id)}
                onToggleOwned={() => onToggleOwned(skin.id)}
                onToggleWishlist={() => onToggleWishlist(skin.id)}
                onOpenDetails={() => onOpenDetails(skin)}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
