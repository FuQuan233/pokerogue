import { SpeciesFormChangeItemTrigger } from "#data/form-change-triggers";
import { SpeciesFormChange } from "#data/pokemon-forms";
import { PokemonForm, PokemonSpecies } from "#data/pokemon-species";
import { AbilityId } from "#enums/ability-id";
import { EggTier } from "#enums/egg-type";
import { FormChangeItem } from "#enums/form-change-item";
import { MoveId } from "#enums/move-id";
import { PokemonType } from "#enums/pokemon-type";
import { SpeciesFormKey } from "#enums/species-form-key";
import { SpeciesId } from "#enums/species-id";
import type { PokemonSpeciesData } from "#types/pokemon-species";

/** Keep the partner's data independent so it can be customized without changing Spheal. */
export function createPartnerSphealData(spheal: PokemonSpeciesData): PokemonSpeciesData {
  const source = spheal.species;
  const formData = {
    type1: PokemonType.ICE,
    type2: PokemonType.WATER,
    height: source.height,
    weight: source.weight,
    ability1: AbilityId.THICK_FAT,
    ability2: AbilityId.FLUFFY,
    abilityHidden: AbilityId.HUSTLE,
    baseTotal: 425,
    baseHp: 80,
    baseAtk: 80,
    baseDef: 80,
    baseSpatk: 80,
    baseSpdef: 80,
    baseSpd: 25,
    catchRate: source.catchRate,
    baseFriendship: source.baseFriendship,
    baseExp: source.baseExp,
    genderDiffs: source.genderDiffs,
  } as const;

  return {
    species: new PokemonSpecies({
      ...formData,
      id: SpeciesId.PARTNER_SPHEAL,
      generation: source.generation,
      category: source.category,
      growthRate: source.growthRate,
      malePercent: source.malePercent,
      canChangeForm: true,
      forms: [
        new PokemonForm({ ...formData, formName: "Normal", formKey: "", isStarterSelectable: true }),
        new PokemonForm({
          ...formData,
          formName: "G-Max",
          formKey: SpeciesFormKey.GIGANTAMAX,
          baseTotal: 525,
          baseHp: 100,
          baseAtk: 100,
          baseDef: 100,
          baseSpatk: 100,
          baseSpdef: 100,
        }),
      ],
    }),
    starter: SpeciesId.PARTNER_SPHEAL,
    starterCost: spheal.starterCost ?? 2,
    prevolution: null,
    evolutions: [],
    eggTier: spheal.eggTier ?? EggTier.COMMON,
    passives: AbilityId.REFRIGERATE,
    levelMoves: [
      [1, MoveId.ROLLOUT],
      [1, MoveId.DEFENSE_CURL],
      [1, MoveId.GROWL],
      [8, MoveId.WATER_GUN],
      [12, MoveId.POWDER_SNOW],
      [16, MoveId.REST],
      [20, MoveId.SNORE],
      [24, MoveId.BRINE],
      [28, MoveId.AURORA_BEAM],
      [32, MoveId.ENCORE],
      [36, MoveId.BODY_SLAM],
      [40, MoveId.SURF],
      [44, MoveId.BLIZZARD],
      [48, MoveId.HAIL],
      [52, MoveId.SHEER_COLD],
      [56, MoveId.BOUNCY_BUBBLE],
      [60, MoveId.FREEZY_FROST],
      [64, MoveId.ROLLING_SPHEAL],
    ],
    tms: [...spheal.tms],
    formChanges: [
      new SpeciesFormChange({
        speciesId: SpeciesId.PARTNER_SPHEAL,
        preFormKey: "",
        evoFormKey: SpeciesFormKey.GIGANTAMAX,
        trigger: new SpeciesFormChangeItemTrigger(FormChangeItem.MAX_MUSHROOMS),
      }),
    ],
  };
}
