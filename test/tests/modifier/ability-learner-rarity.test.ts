import { getGameMode } from "#app/game-mode";
import { abilityLearnerTiers, excludedLearnerAbilities } from "#balance/ability-learner-tiers";
import { allAbilities, modifierTypes } from "#data/data-lists";
import { AbilityId } from "#enums/ability-id";
import { GameModes } from "#enums/game-modes";
import { ModifierTier } from "#enums/modifier-tier";
import { modifierPool } from "#modifiers/modifier-pools";
import { AbilityLearnerModifierType, ModifierTypeGenerator } from "#modifiers/modifier-type";
import { GameManager } from "#test/framework/game-manager";
import { getModifierTierTextTint } from "#ui/text";
import { getEnumValues } from "#utils/enums";
import Phaser from "phaser";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const learnerPools = [
  [ModifierTier.COMMON, "ABILITY_LEARNER", 0xf8f8f8],
  [ModifierTier.GREAT, "ABILITY_LEARNER_GREAT", 0x4998f8],
  [ModifierTier.ULTRA, "ABILITY_LEARNER_ULTRA", 0xf8d038],
  [ModifierTier.ROGUE, "ABILITY_LEARNER_ROGUE", 0xdb4343],
] as const;

describe("Ability learner rarity", () => {
  let phaserGame: Phaser.Game;
  let game: GameManager;

  beforeAll(() => {
    phaserGame = new Phaser.Game({ type: Phaser.HEADLESS });
  });

  beforeEach(() => {
    game = new GameManager(phaserGame);
    game.scene.gameMode = getGameMode(GameModes.CLASSIC);
  });

  it("assigns every ability to exactly one of the four supported colors", () => {
    const abilityIds = getEnumValues(AbilityId);
    expect(Object.keys(abilityLearnerTiers)).toHaveLength(abilityIds.length);
    for (const abilityId of abilityIds) {
      expect(learnerPools.map(([tier]) => tier)).toContain(abilityLearnerTiers[abilityId]);
    }
  });

  it("excludes form-locked abilities and Commander but retains general-purpose boosts", () => {
    for (const id of [
      AbilityId.FORECAST,
      AbilityId.STANCE_CHANGE,
      AbilityId.RKS_SYSTEM,
      AbilityId.DISGUISE,
      AbilityId.COMMANDER,
      AbilityId.TERA_SHIFT,
      AbilityId.ZERO_TO_HERO,
      AbilityId.GULP_MISSILE,
    ]) {
      expect(excludedLearnerAbilities.has(id)).toBe(true);
    }
    for (const id of [AbilityId.BATTLE_BOND, AbilityId.FLOWER_GIFT, AbilityId.KUAI_LAI_BAO_BAO]) {
      expect(excludedLearnerAbilities.has(id)).toBe(false);
    }
  });

  it("reserves red rarity for unrestricted doubling, broad immunity, and the strongest custom abilities", () => {
    for (const abilityId of [
      AbilityId.HUGE_POWER,
      AbilityId.PURE_POWER,
      AbilityId.WONDER_GUARD,
      AbilityId.KUAI_LAI_BAO_BAO,
      AbilityId.FA_BAO_SHI_LING,
    ]) {
      expect(new AbilityLearnerModifierType(abilityId).tier).toBe(ModifierTier.ROGUE);
    }
    expect(new AbilityLearnerModifierType(AbilityId.TRUANT).tier).toBe(ModifierTier.COMMON);
  });

  it.each(learnerPools)(
    "randomly offers only implemented tier %s abilities with the correct color",
    (tier, id, tint) => {
      const entry = modifierPool[tier].find(item => item.modifierType.id === id);
      expect(entry?.modifierType).toBeInstanceOf(ModifierTypeGenerator);
      const generator = entry!.modifierType as ModifierTypeGenerator;
      const available = getEnumValues(AbilityId).filter(
        abilityId =>
          abilityId !== AbilityId.NONE
          && !excludedLearnerAbilities.has(abilityId)
          && !allAbilities[abilityId].unimplemented
          && abilityLearnerTiers[abilityId] === tier,
      );
      expect(available.length).toBeGreaterThan(0);
      const random = vi.spyOn(Phaser.Math.RND, "integerInRange");
      const offered = new Set<AbilityId>();
      for (let index = 0; index < available.length; index++) {
        random.mockReturnValue(index);
        const type = generator.generateType([]) as AbilityLearnerModifierType;
        expect(type).toBeInstanceOf(AbilityLearnerModifierType);
        expect(type.abilityId).not.toBe(AbilityId.NONE);
        expect(allAbilities[type.abilityId].unimplemented).toBe(false);
        expect(abilityLearnerTiers[type.abilityId]).toBe(tier);
        expect(type.tier).toBe(tier);
        expect(type.getOrInferTier()).toBe(tier);
        expect(type.id).toBe(id);
        expect(getModifierTierTextTint(type.tier)).toBe(tint);
        offered.add(type.abilityId);
      }
      expect(offered).toEqual(new Set(available));
    },
  );

  it.each(learnerPools)(
    "cannot force another rarity or an unimplemented ability through the tier %s generator",
    (tier, id) => {
      const generator = modifierTypes[id]();
      for (const abilityId of getEnumValues(AbilityId)) {
        const type = generator.generateType([], [abilityId]) as AbilityLearnerModifierType | null;
        if (
          abilityId === AbilityId.NONE
          || excludedLearnerAbilities.has(abilityId)
          || allAbilities[abilityId].unimplemented
          || abilityLearnerTiers[abilityId] !== tier
        ) {
          expect(type, AbilityId[abilityId]).toBeNull();
        } else {
          expect(type?.abilityId, AbilityId[abilityId]).toBe(abilityId);
          expect(type?.tier, AbilityId[abilityId]).toBe(tier);
        }
      }
      for (const invalid of [-1, Number.MAX_SAFE_INTEGER, "HUGE_POWER", null]) {
        expect(generator.generateType([], [invalid])).toBeNull();
      }
      expect(generator.generateType([], [])).toBeNull();
      expect(generator.generateType([], [AbilityId.HUGE_POWER, AbilityId.PURE_POWER])).toBeNull();
    },
  );

  it.each(learnerPools)("keeps tier %s learners exclusive to classic rewards", (tier, id) => {
    const entry = modifierPool[tier].find(item => item.modifierType.id === id)!;
    const weight = () => (typeof entry.weight === "function" ? entry.weight([], 0) : entry.weight);
    expect(weight()).toBeGreaterThan(0);
    for (const mode of [GameModes.ENDLESS, GameModes.SPLICED_ENDLESS, GameModes.DAILY, GameModes.PVP]) {
      game.scene.gameMode = getGameMode(mode);
      expect(weight()).toBe(0);
    }
    game.scene.gameMode = getGameMode(GameModes.CLASSIC);
    expect(weight()).toBeGreaterThan(0);
    for (const otherTier of getEnumValues(ModifierTier).filter(value => value !== tier)) {
      expect(modifierPool[otherTier]?.some(item => item.modifierType.id === id) ?? false).toBe(false);
    }
  });

  it.each([
    ["ABILITY_SUN_DEVOURER", AbilityId.SUN_DEVOURER, ModifierTier.ULTRA],
    ["ABILITY_MOON_RADIANCE", AbilityId.MOON_RADIANCE, ModifierTier.ROGUE],
  ] as const)("preserves %s outside classic at its strength rarity", (id, abilityId, tier) => {
    const entry = modifierPool[tier].find(item => item.modifierType.id === id)!;
    expect(entry?.modifierType).toBeInstanceOf(AbilityLearnerModifierType);
    expect((entry.modifierType as AbilityLearnerModifierType).abilityId).toBe(abilityId);
    expect(entry.modifierType.tier).toBe(tier);
    const weight = () => (typeof entry.weight === "function" ? entry.weight([], 0) : entry.weight);
    for (const mode of getEnumValues(GameModes)) {
      game.scene.gameMode = getGameMode(mode);
      if (game.scene.gameMode.isClassic) {
        expect(weight(), GameModes[mode]).toBe(0);
      } else {
        expect(weight(), GameModes[mode]).toBeGreaterThan(0);
      }
    }
    for (const otherTier of getEnumValues(ModifierTier).filter(value => value !== tier)) {
      expect(modifierPool[otherTier]?.some(item => item.modifierType.id === id) ?? false).toBe(false);
    }
  });
});
