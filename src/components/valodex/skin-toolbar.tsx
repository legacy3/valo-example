"use client";

import Image from "next/image";
import { SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CollectionStatusFilter, SkinFilters, SortOption } from "@/lib/filter-skins";
import type { SkinTier, Weapon } from "@/types/valorant";

const STATUS_OPTIONS: { value: CollectionStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "owned", label: "Owned" },
  { value: "wishlist", label: "Wishlist" },
  { value: "not-owned", label: "Not Owned" },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "name-asc", label: "Name A–Z" },
  { value: "name-desc", label: "Name Z–A" },
  { value: "weapon", label: "Weapon" },
  { value: "owned-first", label: "Owned first" },
];

type SkinToolbarProps = {
  filters: SkinFilters;
  onFiltersChange: (patch: Partial<SkinFilters>) => void;
  weapons: Weapon[];
  tiers: SkinTier[];
};

export function SkinToolbar({ filters, onFiltersChange, weapons, tiers }: SkinToolbarProps) {
  return (
    <div className="sticky top-0 z-10 -mx-4 border-b border-border bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:-mx-6 sm:px-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search skins..."
              aria-label="Search skins"
              value={filters.search}
              onChange={(event) => onFiltersChange({ search: event.target.value })}
              className="pl-8"
            />
          </div>

          <Select
            value={filters.weaponId ?? "all"}
            onValueChange={(value) =>
              onFiltersChange({ weaponId: value === "all" ? null : value })
            }
          >
            <SelectTrigger className="w-[150px]" aria-label="Filter by weapon">
              {/* base-ui's SelectValue shows the raw value unless told how to
                  format it — it doesn't mirror the matching SelectItem like
                  Radix does. */}
              <SelectValue>
                {(value: string) =>
                  value === "all" ? "All Weapons" : (weapons.find((w) => w.id === value)?.name ?? "All Weapons")
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Weapons</SelectItem>
              {weapons.map((weapon) => (
                <SelectItem key={weapon.id} value={weapon.id}>
                  {weapon.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.tierId ?? "all"}
            onValueChange={(value) => onFiltersChange({ tierId: value === "all" ? null : value })}
          >
            <SelectTrigger className="w-[150px]" aria-label="Filter by content tier">
              <SelectValue>
                {(value: string) =>
                  value === "all" ? "All Tiers" : (tiers.find((t) => t.id === value)?.name ?? "All Tiers")
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tiers</SelectItem>
              {tiers.map((tier) => (
                <SelectItem key={tier.id} value={tier.id}>
                  <span className="flex items-center gap-1.5">
                    {tier.iconUrl ? (
                      <Image src={tier.iconUrl} alt="" width={14} height={14} className="opacity-80" />
                    ) : null}
                    {tier.name}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.sort}
            onValueChange={(value) => onFiltersChange({ sort: value as SortOption })}
          >
            <SelectTrigger className="w-[140px]" aria-label="Sort skins">
              <SelectValue>
                {(value: SortOption) => SORT_OPTIONS.find((option) => option.value === value)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value={filters.status}
            onValueChange={(value) => onFiltersChange({ status: value as CollectionStatusFilter })}
          >
            <TabsList>
              {STATUS_OPTIONS.map((option) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            <Switch
              id="hide-owned"
              checked={filters.hideOwned}
              onCheckedChange={(checked) => onFiltersChange({ hideOwned: checked })}
            />
            <Label htmlFor="hide-owned" className="text-sm text-muted-foreground">
              Hide owned
            </Label>
          </div>
        </div>
      </div>
    </div>
  );
}
