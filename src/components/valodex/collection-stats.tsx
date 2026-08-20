type CollectionStatsProps = {
  ownedCount: number;
  wishlistCount: number;
  totalCount: number;
  completionPercent: number;
};

export function CollectionStats({
  ownedCount,
  wishlistCount,
  totalCount,
  completionPercent,
}: CollectionStatsProps) {
  return (
    <div className="flex flex-col gap-2 py-3">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <p className="text-foreground">
          <span className="font-semibold">{ownedCount}</span>
          <span className="text-muted-foreground"> / {totalCount} owned — </span>
          <span className="font-semibold text-primary">{completionPercent}% complete</span>
        </p>
        <p className="text-muted-foreground">{wishlistCount} wishlisted</p>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${completionPercent}%` }}
        />
      </div>
    </div>
  );
}
