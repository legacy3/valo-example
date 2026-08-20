import type { Skin } from "@/types/valorant";

// The weapon slots a "full loadout" is judged by.
export const LOADOUT_WEAPON_NAMES = [
  "Classic",
  "Ghost",
  "Sheriff",
  "Spectre",
  "Vandal",
  "Phantom",
  "Operator",
  "Melee",
] as const;

export type LoadoutSlot = {
  weaponName: string;
  skin: Skin | null;
};

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** Rolls one random owned skin per loadout weapon. Never picks an unowned skin. */
export function generateRandomLoadout(skins: Skin[], ownedSkinIds: Set<string>): LoadoutSlot[] {
  return LOADOUT_WEAPON_NAMES.map((weaponName) => {
    const owned = skins.filter(
      (skin) => skin.weaponName === weaponName && ownedSkinIds.has(skin.id)
    );
    return { weaponName, skin: owned.length > 0 ? pickRandom(owned) : null };
  });
}
