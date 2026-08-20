import type { Skin } from "@/types/valorant";
import { RandomLoadout } from "@/components/valodex/random-loadout";

type HeaderProps = {
  ownedCount: number;
  wishlistCount: number;
  completionPercent: number;
  skins: Skin[];
  ownedSkinIds: string[];
};

export function Header({
  ownedCount,
  wishlistCount,
  completionPercent,
  skins,
  ownedSkinIds,
}: HeaderProps) {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-foreground">
            Valo<span className="text-primary">Dex</span>
          </h1>
          <p className="text-xs text-muted-foreground">Your Valorant skin collection</p>
        </div>

        <div className="flex items-center gap-4">
          <dl className="flex items-center gap-4 text-xs">
            <div className="text-right">
              <dt className="text-muted-foreground">Owned</dt>
              <dd className="font-semibold text-foreground">{ownedCount}</dd>
            </div>
            <div className="text-right">
              <dt className="text-muted-foreground">Wishlist</dt>
              <dd className="font-semibold text-foreground">{wishlistCount}</dd>
            </div>
            <div className="text-right">
              <dt className="text-muted-foreground">Complete</dt>
              <dd className="font-semibold text-primary">{completionPercent}%</dd>
            </div>
          </dl>
          <RandomLoadout skins={skins} ownedSkinIds={ownedSkinIds} />
        </div>
      </div>
    </header>
  );
}
