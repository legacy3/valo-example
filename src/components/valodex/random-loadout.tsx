"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ImageOffIcon, ShuffleIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/valodex/empty-state";
import { generateRandomLoadout } from "@/lib/random-loadout";
import type { Skin } from "@/types/valorant";

type RandomLoadoutProps = {
  skins: Skin[];
  ownedSkinIds: string[];
};

export function RandomLoadout({ skins, ownedSkinIds }: RandomLoadoutProps) {
  const [open, setOpen] = useState(false);
  // Bumping this forces a fresh roll without duplicating the generation logic.
  const [rollCount, setRollCount] = useState(0);

  const ownedSet = useMemo(() => new Set(ownedSkinIds), [ownedSkinIds]);
  const loadout = useMemo(
    () => generateRandomLoadout(skins, ownedSet),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rollCount intentionally re-triggers the random roll
    [skins, ownedSet, rollCount]
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm">
            <ShuffleIcon className="size-4" />
            Random Loadout
          </Button>
        }
      />
      <DialogContent className="max-w-md sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Random Loadout</DialogTitle>
          <DialogDescription>Rolled from skins you own.</DialogDescription>
        </DialogHeader>

        {ownedSkinIds.length === 0 ? (
          <EmptyState message="Add some skins to your collection first." />
        ) : (
          <>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-2">
              {loadout.map((slot) => (
                <li
                  key={slot.weaponName}
                  className="flex items-center gap-2.5 rounded-lg border border-border bg-card p-2"
                >
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted/40">
                    {slot.skin?.imageUrl ? (
                      <Image
                        src={slot.skin.imageUrl}
                        alt={slot.skin.name}
                        fill
                        sizes="48px"
                        className="object-contain p-1"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ImageOffIcon className="size-4 text-muted-foreground/40" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{slot.weaponName}</p>
                    <p className="truncate text-sm font-medium text-foreground">
                      {slot.skin?.name ?? "No owned skin"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <Button variant="outline" onClick={() => setRollCount((count) => count + 1)}>
              <ShuffleIcon className="size-4" />
              Reroll
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
