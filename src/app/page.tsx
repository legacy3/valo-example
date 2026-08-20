import { fetchRawContentTiers, fetchRawWeapons } from "@/lib/valorant-api";
import { normalizeWeaponsData } from "@/lib/normalize-skins";
import { ValoDexApp } from "@/components/valodex/valodex-app";
import { ApiErrorState } from "@/components/valodex/api-error-state";
import type { Skin, SkinTier, Weapon } from "@/types/valorant";

// Server Component: the external dataset is fetched and normalized here, then
// handed to the client component as plain props. The raw API response never
// reaches the browser or any client code.
export default async function Home() {
  let dataset: { skins: Skin[]; weapons: Weapon[]; tiers: SkinTier[] } | null = null;

  try {
    const [weaponsResponse, tiersResponse] = await Promise.all([
      fetchRawWeapons(),
      fetchRawContentTiers(),
    ]);
    dataset = normalizeWeaponsData(weaponsResponse.data, tiersResponse.data);
  } catch (error) {
    console.error("Failed to load Valorant skin data:", error);
  }

  if (!dataset) return <ApiErrorState />;

  return <ValoDexApp skins={dataset.skins} weapons={dataset.weapons} tiers={dataset.tiers} />;
}
