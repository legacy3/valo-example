"use client";

import { useState } from "react";
import Image from "next/image";
import { CheckCircle2Icon, HeartIcon, ImageOffIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Skin } from "@/types/valorant";

type SkinDetailsProps = {
  skin: Skin | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  owned: boolean;
  wishlisted: boolean;
  onToggleOwned: () => void;
  onToggleWishlist: () => void;
};

export function SkinDetails({
  skin,
  open,
  onOpenChange,
  owned,
  wishlisted,
  onToggleOwned,
  onToggleWishlist,
}: SkinDetailsProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-4 sm:max-w-xl">
        {skin ? (
          // Keying on skin.id remounts the body (and its chroma selection
          // state) whenever the selected skin changes, instead of resetting
          // it with an effect.
          <SkinDetailsBody
            key={skin.id}
            skin={skin}
            owned={owned}
            wishlisted={wishlisted}
            onToggleOwned={onToggleOwned}
            onToggleWishlist={onToggleWishlist}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

type SkinDetailsBodyProps = {
  skin: Skin;
  owned: boolean;
  wishlisted: boolean;
  onToggleOwned: () => void;
  onToggleWishlist: () => void;
};

function SkinDetailsBody({
  skin,
  owned,
  wishlisted,
  onToggleOwned,
  onToggleWishlist,
}: SkinDetailsBodyProps) {
  const [selectedChromaId, setSelectedChromaId] = useState<string | null>(null);

  const selectedChroma = skin.chromas.find((chroma) => chroma.id === selectedChromaId);
  const previewImageUrl = selectedChroma?.imageUrl ?? skin.imageUrl;

  return (
    <>
      <DialogHeader>
        <DialogTitle>{skin.name}</DialogTitle>
        <DialogDescription className="flex items-center gap-2">
          {skin.weaponName}
          {skin.tier ? (
            <Badge variant="outline" className="gap-1 font-normal text-muted-foreground">
              {skin.tier.iconUrl ? (
                <Image src={skin.tier.iconUrl} alt="" width={11} height={11} className="opacity-80" />
              ) : null}
              {skin.tier.name}
            </Badge>
          ) : null}
        </DialogDescription>
      </DialogHeader>

      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-muted/40">
        {previewImageUrl ? (
          <Image
            src={previewImageUrl}
            alt={selectedChroma?.name ?? skin.name}
            fill
            sizes="(min-width: 640px) 576px, 100vw"
            className="object-contain p-4"
            priority
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ImageOffIcon className="size-10 text-muted-foreground/50" />
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <Button variant={owned ? "default" : "outline"} className="flex-1" onClick={onToggleOwned}>
          <CheckCircle2Icon className="size-4" />
          {owned ? "Owned" : "Mark as owned"}
        </Button>
        <Button
          variant={wishlisted ? "default" : "outline"}
          className="flex-1"
          onClick={onToggleWishlist}
        >
          <HeartIcon className="size-4" fill={wishlisted ? "currentColor" : "none"} />
          {wishlisted ? "Wishlisted" : "Add to wishlist"}
        </Button>
      </div>

      {skin.chromas.length > 0 ? (
        <>
          <Separator />
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-foreground">Variants</p>
            <div className="flex flex-wrap gap-2">
              {skin.chromas.map((chroma) => {
                const isSelected = chroma.id === selectedChromaId;
                return (
                  <button
                    key={chroma.id}
                    type="button"
                    onClick={() => setSelectedChromaId(isSelected ? null : chroma.id)}
                    aria-pressed={isSelected}
                    aria-label={chroma.name}
                    title={chroma.name}
                    className={cn(
                      "relative size-14 shrink-0 overflow-hidden rounded-md border bg-muted/40 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected ? "border-primary" : "border-border hover:border-muted-foreground/50"
                    )}
                  >
                    {chroma.imageUrl ? (
                      <Image
                        src={chroma.imageUrl}
                        alt={chroma.name}
                        fill
                        sizes="56px"
                        className="object-contain p-1"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ImageOffIcon className="size-4 text-muted-foreground/50" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
