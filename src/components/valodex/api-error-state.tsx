"use client";

import { Button } from "@/components/ui/button";

export function ApiErrorState() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="text-lg font-semibold text-foreground">Couldn&apos;t load skin data</p>
      <p className="max-w-sm text-sm text-muted-foreground">
        valorant-api.com didn&apos;t respond. Check your connection and try again.
      </p>
      <Button onClick={() => window.location.reload()}>Retry</Button>
    </div>
  );
}
