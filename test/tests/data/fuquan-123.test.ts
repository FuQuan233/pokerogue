import { speciesDataRegistry } from "#app/global-species-data-registry";
import { laboratoryBiome } from "#biomes/laboratory";
import { allAbilities, allMoves } from "#data/data-lists";
import { Egg } from "#data/egg";
import { AbilityId } from "#enums/ability-id";
import { BiomeId } from "#enums/biome-id";
import { DexAttr } from "#enums/dex-attr";
import { EggSourceType } from "#enums/egg-source-types";
import { LearnableMoveSource } from "#enums/learnable-move-source";
import { ModifierTier } from "#enums/modifier-tier";
import { MoveId } from "#enums/move-id";
import { PartyMemberStrength } from "#enums/party-member-strength";
import { SpeciesId } from "#enums/species-id";
import { TrainerType } from "#enums/trainer-type";
import { TrainerVariant } from "#enums/trainer-variant";
import { VariantTier } from "#enums/variant-tier";
import { Trainer } from "#field/trainer";
import { modifierPool } from "#modifiers/modifier-pools";
import { EggData } from "#system/egg-data";
import { GameData } from "#system/game-data";
import { applySessionVersionMigration } from "#system/version-converter";
import { GameManager } from "#test/framework/game-manager";
import * as Utils from "#utils/common";
import Phaser from "phaser";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

describe("FuQuan 1.12.3 compatibility", () => {
  let phaserGame: Phaser.Game;
  let game: GameManager;
  const id = SpeciesId.BULBASAUR;
  beforeAll(() => {
    phaserGame = new Phaser.Game({ type: Phaser.HEADLESS });
  });
  beforeEach(() => {
    game = new GameManager(phaserGame);
  });

  it("upgrades old primary, donor, learned, enemy and summon IDs once without changing move IDs", () => {
    const mon = {
      customPokemonData: { ability: 319, passive: 320, learnedAbilities: [318, 319, 320, 321, 322] },
      fusionCustomPokemonData: { ability: 321, passive: 322, learnedAbilities: [321, 322] },
      summonData: { ability: 320, passiveAbility: 321, abilitiesApplied: [319, 322] },
      moveset: [{ moveId: 320 }],
    };
    const data = { gameVersion: "1.12.1.0", money: 1, party: [mon], enemyParty: [structuredClone(mon)] };
    applySessionVersionMigration(data);
    applySessionVersionMigration(data);
    for (const p of [data.party[0], data.enemyParty[0]]) {
      expect(p.customPokemonData).toEqual({ ability: 321, passive: 322, learnedAbilities: [318, 321, 322, 323, 324] });
      expect(p.fusionCustomPokemonData).toEqual({ ability: 323, passive: 324, learnedAbilities: [323, 324] });
      expect(p.summonData).toEqual({ ability: 322, passiveAbility: 323, abilitiesApplied: [321, 324] });
      expect(p.moveset[0].moveId).toBe(320);
    }
    expect([
      AbilityId.AURA_GUARD,
      AbilityId.SPECIAL_ORDER,
      AbilityId.SUN_DEVOURER,
      AbilityId.MOON_RADIANCE,
      AbilityId.KUAI_LAI_BAO_BAO,
      AbilityId.FA_BAO_SHI_LING,
    ]).toEqual([319, 320, 321, 322, 323, 324]);
    for (const key of [319, 320, 321, 322, 323, 324]) {
      expect(allAbilities[key].id).toBe(key);
    }
    const fresh = { gameVersion: "1.12.3.0", party: [{ customPokemonData: { ability: 319, passive: 320 } }] };
    applySessionVersionMigration(fresh);
    expect(fresh.party[0].customPokemonData).toEqual({ ability: 319, passive: 320 });
  });

  it("loads a pre-pity system save, restores missing starters and preserves the compensated counters on reload", () => {
    const raw = game.scene.gameData.getSystemSaveData();
    const serialize = (value: unknown) => JSON.stringify(value, (_, v) => (typeof v === "bigint" ? v.toString() : v));
    const old = JSON.parse(serialize(raw));
    old.gameVersion = "1.12.1.0";
    for (const starter of Object.values(old.starterData) as Record<string, unknown>[]) {
      delete starter.pity;
    }
    delete old.starterData[SpeciesId.PARTNER_SPHEAL];
    delete old.dexData[SpeciesId.PARTNER_SPHEAL];
    old.dexData[SpeciesId.TUBAOQIU].hatchedCount = 40;
    old.dexData[SpeciesId.TUBAOQIU].caughtAttr = "0";
    old.dexData[SpeciesId.BAOLILONG].caughtAttr = DexAttr.NON_SHINY.toString();
    old.starterData[id].candyCount = 45;
    old.eggPity = [0, 4, 17, 105];
    const restored = GameData.fromRawSystem(serialize(old));
    expect(restored.starterData[SpeciesId.TUBAOQIU].pity).toEqual([0, 6]);
    expect(restored.starterData[SpeciesId.PARTNER_SPHEAL].pity).toEqual([0, 0]);
    expect(restored.dexData[SpeciesId.BAOLILONG].caughtAttr).toBe(DexAttr.NON_SHINY);
    expect(restored.eggPity).toEqual([0, 4, 17, 105]);
    expect(restored.starterData[id].candyCount).toBe(45);
    restored.starterData[id].pity = [18, 4];
    const saved = restored.getSystemSaveData();
    saved.gameVersion = "1.12.3.0";
    expect(GameData.fromRawSystem(serialize(saved)).starterData[id].pity).toEqual([18, 4]);
  });

  it("keeps unlock gacha independent, forces missing red on the 11th shiny and never counts a saved egg twice", () => {
    const scene = game.scene;
    const starter = scene.gameData.starterData[id];
    vi.spyOn(speciesDataRegistry.getSpecies(id), "hasVariants").mockReturnValue(true);
    scene.gameData.dexData[id].caughtAttr = DexAttr.VARIANT_2;
    starter.pity = [20, 10];
    const before = scene.gameData.eggPity.slice();
    const unlock = new Egg({ scene, species: id, sourceType: EggSourceType.GACHA_UNLOCK, pulled: true });
    expect(unlock.isShiny).toBe(true);
    expect(unlock.variantTier).toBe(VariantTier.EPIC);
    expect(starter.pity).toEqual([20, 10]);
    expect(scene.gameData.eggPity).toEqual(before);
    scene.gameData.eggs = [];
    const egg = new Egg({ scene, species: id, sourceType: EggSourceType.SAME_SPECIES_EGG });
    expect(egg.isShiny).toBe(true);
    expect(egg.variantTier).toBe(VariantTier.EPIC);
    expect(starter.pity).toEqual([0, 0]);
    starter.pity = [7, 2];
    const reloaded = new EggData(JSON.parse(JSON.stringify(new EggData(egg)))).toEgg();
    expect(reloaded.variantTier).toBe(VariantTier.EPIC);
    expect(starter.pity).toEqual([7, 2]);
  });

  it("uses both lab routes, the revised Eternatus learnset and Champions move tuning", () => {
    expect(laboratoryBiome.biomeLinks).toEqual([BiomeId.CONSTRUCTION_SITE, BiomeId.ISLAND]);
    const moves = speciesDataRegistry.getLevelMoves(SpeciesId.ETERNATUS);
    expect(moves).toContainEqual([64, MoveId.SLUDGE_WAVE]);
    expect(moves).toContainEqual([72, MoveId.COSMIC_POWER]);
    expect(allMoves[MoveId.ROCK_SLIDE].accuracy).toBe(95);
    expect(allMoves[MoveId.SLASH].power).toBe(80);
  });

  it("gates evolution items at wave 11 and filters a useless Memory Mushroom", async () => {
    await game.classicMode.startBattle(id);
    const party = game.scene.getPlayerParty();
    const weight = (tier: ModifierTier, key: string) => {
      const w = modifierPool[tier].find(entry => entry.modifierType.id === key)!.weight;
      return typeof w === "number" ? w : w(party, 0);
    };
    for (const [wave, normal, rare] of [
      [10, 0, 0],
      [11, 2, 4],
      [21, 4, 8],
      [101, 10, 40],
    ]) {
      game.scene.currentBattle.waveIndex = wave;
      expect(weight(ModifierTier.GREAT, "EVOLUTION_ITEM")).toBe(normal);
      expect(weight(ModifierTier.ULTRA, "RARE_EVOLUTION_ITEM")).toBe(rare);
    }
    const learnable = vi.spyOn(party[0], "getLearnableLevelMoves").mockReturnValue([]);
    expect(weight(ModifierTier.GREAT, "MEMORY_MUSHROOM")).toBe(0);
    learnable.mockReturnValue([[1, MoveId.SPLASH, LearnableMoveSource.LEVEL]]);
    expect(weight(ModifierTier.GREAT, "MEMORY_MUSHROOM")).toBeGreaterThan(0);
  });

  it("rerolls a prevolution of an already reserved trainer member", async () => {
    await game.classicMode.startBattle(SpeciesId.MAGIKARP);
    const trainer = new Trainer(TrainerType.SCUBA_DIVER, TrainerVariant.DEFAULT, 0);
    trainer.registerRepresentedSpecies(SpeciesId.GYARADOS);
    vi.spyOn(Utils, "randSeedInt").mockReturnValue(200);
    const pick = vi
      .spyOn(Utils, "randSeedItem")
      .mockReturnValueOnce(SpeciesId.MAGIKARP)
      .mockReturnValue(SpeciesId.TENTACOOL);
    const rolled = trainer.genNewPartyMemberSpecies(5, PartyMemberStrength.AVERAGE);
    expect(pick.mock.calls.length).toBeGreaterThan(1);
    expect(rolled.speciesId).toBe(SpeciesId.TENTACOOL);
  });
});
