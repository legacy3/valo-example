"use client";

import Image from "next/image";
import { CheckCircle2Icon, HeartIcon, ImageOffIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Skin } from "@/types/valorant";

type SkinCardProps = {
  skin: Skin;
  owned: boolean;
  wishlisted: boolean;
  onToggleOwned: () => void;
  onToggleWishlist: () => void;
  onOpenDetails: () => void;
};

export function SkinCard({
  skin,
  owned,
  wishlisted,
  onToggleOwned,
  onToggleWishlist,
  onOpenDetails,
}: SkinCardProps) {
  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-lg border bg-card transition-colors",
        owned ? "border-primary/40" : "border-border hover:border-muted-foreground/40"
      )}
    >
      <button
        type="button"
        onClick={onOpenDetails}
        className="relative aspect-[4/3] w-full bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`View details for ${skin.name}`}
      >
        {skin.imageUrl ? (
          <Image
            src={skin.imageUrl}
            alt={skin.name}
            fill
            sizes="(min-width: 1280px) 16vw, (min-width: 768px) 22vw, 45vw"
            className="object-contain p-3 transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ImageOffIcon className="size-8 text-muted-foreground/50" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-black/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      </button>

      <div className="absolute top-1.5 right-1.5 flex gap-1">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleWishlist();
          }}
          aria-label={wishlisted ? `Remove ${skin.name} from wishlist` : `Add ${skin.name} to wishlist`}
          aria-pressed={wishlisted}
          className={cn(
            "flex size-7 items-center justify-center rounded-full border backdrop-blur-sm transition-colors",
            wishlisted
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border/80 bg-background/70 text-muted-foreground hover:text-foreground"
          )}
        >
          <HeartIcon className="size-3.5" fill={wishlisted ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleOwned();
          }}
          aria-label={owned ? `Mark ${skin.name} as not owned` : `Mark ${skin.name} as owned`}
          aria-pressed={owned}
          className={cn(
            "flex size-7 items-center justify-center rounded-full border backdrop-blur-sm transition-colors",
            owned
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border/80 bg-background/70 text-muted-foreground hover:text-foreground"
          )}
        >
          <CheckCircle2Icon className="size-3.5" />
        </button>
      </div>

      <button type="button" onClick={onOpenDetails} className="flex flex-col gap-0.5 px-2.5 py-2 text-left">
        <div className="flex items-center gap-1.5">
          {skin.tier?.iconUrl ? (
            <Image
              src={skin.tier.iconUrl}
              alt={skin.tier.name}
              title={skin.tier.name}
              width={12}
              height={12}
              className="shrink-0 opacity-70"
            />
          ) : null}
          <p className="truncate text-sm font-medium text-foreground">{skin.name}</p>
        </div>
        <p className="truncate text-xs text-muted-foreground">{skin.weaponName}</p>
      </button>
    </div>
  );
}
