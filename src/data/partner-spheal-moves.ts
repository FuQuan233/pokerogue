import { speciesDataRegistry } from "#app/global-species-data-registry";
import { tmPoolTiers } from "#balance/tm-pool-tiers";
import { allMoves } from "#data/data-lists";
import { ModifierTier } from "#enums/modifier-tier";
import { PokemonType } from "#enums/pokemon-type";
import { SpeciesId } from "#enums/species-id";

/** Both partner forms share this TM pool, resolved after the move data initializes. */
export function initPartnerSphealTms(): void {
  const data = speciesDataRegistry.getSpeciesData(SpeciesId.PARTNER_SPHEAL);
  const tms = new Set(data.tms);
  for (const move of allMoves) {
    if (move.type === PokemonType.WATER || move.type === PokemonType.ICE) {
      tms.add(move.id);
      tmPoolTiers[move.id] ??= ModifierTier.ULTRA;
    }
  }
  data.tms = [...tms];
}
