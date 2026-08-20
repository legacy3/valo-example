// Our own domain model. Components only ever see these shapes — the raw
// valorant-api.com response types below never leave src/lib/valorant-api.ts
// and src/lib/normalize-skins.ts.

export type WeaponCategory =
  | "Sidearm"
  | "SMG"
  | "Shotgun"
  | "Rifle"
  | "Sniper"
  | "Heavy"
  | "Melee";

export type SkinChroma = {
  id: string;
  name: string;
  imageUrl: string | null;
};

export type SkinTier = {
  id: string;
  name: string;
  iconUrl: string | null;
  rank: number;
};

export type Skin = {
  id: string;
  name: string;
  weaponId: string;
  weaponName: string;
  weaponCategory: WeaponCategory;
  imageUrl: string | null;
  tier: SkinTier | null;
  /** Selectable variants. Empty when the skin has no meaningful alternates. */
  chromas: SkinChroma[];
};

export type Weapon = {
  id: string;
  name: string;
  category: WeaponCategory;
};

// ---------------------------------------------------------------------------
// Raw valorant-api.com shapes (only the fields this app reads)
// ---------------------------------------------------------------------------

export type RawContentTier = {
  uuid: string;
  displayName: string;
  rank: number;
  displayIcon: string | null;
};

export type RawChroma = {
  uuid: string;
  displayName: string;
  displayIcon: string | null;
  fullRender: string | null;
  swatch: string | null;
};

export type RawSkin = {
  uuid: string;
  displayName: string;
  contentTierUuid: string | null;
  displayIcon: string | null;
  chromas: RawChroma[];
};

export type RawWeapon = {
  uuid: string;
  displayName: string;
  category: string;
  displayIcon: string | null;
  skins: RawSkin[];
};

export type RawWeaponsResponse = {
  status: number;
  data: RawWeapon[];
};

export type RawContentTiersResponse = {
  status: number;
  data: RawContentTier[];
};
