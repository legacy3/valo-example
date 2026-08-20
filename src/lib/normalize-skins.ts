import type {
  RawContentTier,
  RawWeapon,
  Skin,
  SkinTier,
  Weapon,
  WeaponCategory,
} from "@/types/valorant";

const CATEGORY_LABELS: Record<string, WeaponCategory> = {
  "EEquippableCategory::Sidearm": "Sidearm",
  "EEquippableCategory::SMG": "SMG",
  "EEquippableCategory::Shotgun": "Shotgun",
  "EEquippableCategory::Rifle": "Rifle",
  "EEquippableCategory::Sniper": "Sniper",
  "EEquippableCategory::Heavy": "Heavy",
  "EEquippableCategory::Melee": "Melee",
};

function toWeaponCategory(rawCategory: string | null): WeaponCategory {
  return (rawCategory && CATEGORY_LABELS[rawCategory]) || "Rifle";
}

// The upstream API lists a "Standard <Weapon>" and a "Random Favorite Skin"
// entry for every weapon slot. They share one trait real cosmetic skins never
// have: no content tier, because they aren't purchasable. Filtering on that
// keeps this cleanup rule in one place instead of name-matching everywhere.
function isRealSkin(contentTierUuid: string | null): boolean {
  return contentTierUuid !== null;
}

function buildTierLookup(tiers: RawContentTier[]): Map<string, SkinTier> {
  const lookup = new Map<string, SkinTier>();
  for (const tier of tiers) {
    lookup.set(tier.uuid, {
      id: tier.uuid,
      name: tier.displayName,
      iconUrl: tier.displayIcon,
      rank: tier.rank,
    });
  }
  return lookup;
}

// Chroma names carry stray "\r\n(Variant 1 Red)" suffixes in the source data.
// Keep only the first line so the UI shows a clean name.
function cleanChromaName(rawName: string, fallback: string): string {
  const firstLine = rawName.split(/[\r\n]/)[0].trim();
  return firstLine || fallback;
}

/**
 * Turns the raw valorant-api.com response into this app's domain model,
 * dropping default/base weapon entries so browsing feels sensible.
 */
export function normalizeWeaponsData(
  rawWeapons: RawWeapon[],
  rawTiers: RawContentTier[]
): { skins: Skin[]; weapons: Weapon[]; tiers: SkinTier[] } {
  const tierLookup = buildTierLookup(rawTiers);
  const skins: Skin[] = [];
  const weapons: Weapon[] = [];

  for (const rawWeapon of rawWeapons) {
    const category = toWeaponCategory(rawWeapon.category);
    weapons.push({ id: rawWeapon.uuid, name: rawWeapon.displayName, category });

    for (const rawSkin of rawWeapon.skins) {
      if (!isRealSkin(rawSkin.contentTierUuid)) continue;

      skins.push({
        id: rawSkin.uuid,
        name: rawSkin.displayName,
        weaponId: rawWeapon.uuid,
        weaponName: rawWeapon.displayName,
        weaponCategory: category,
        imageUrl: rawSkin.displayIcon ?? rawSkin.chromas[0]?.fullRender ?? null,
        tier: rawSkin.contentTierUuid ? (tierLookup.get(rawSkin.contentTierUuid) ?? null) : null,
        // A skin with only one "chroma" has no real alternate look — that
        // single entry is just the base skin, already shown as the artwork.
        chromas:
          rawSkin.chromas.length > 1
            ? rawSkin.chromas.map((chroma) => ({
                id: chroma.uuid,
                name: cleanChromaName(chroma.displayName, rawSkin.displayName),
                imageUrl: chroma.fullRender ?? chroma.displayIcon ?? chroma.swatch ?? null,
              }))
            : [],
      });
    }
  }

  skins.sort((a, b) => a.name.localeCompare(b.name));
  weapons.sort((a, b) => a.name.localeCompare(b.name));

  // Rank order matches how Riot presents tiers in-game: Select up to Ultra.
  const tiers = Array.from(tierLookup.values()).sort((a, b) => a.rank - b.rank);

  return { skins, weapons, tiers };
}
