import { getGameMode } from "#app/game-mode";
import { excludedLearnerAbilities } from "#balance/ability-learner-tiers";
import { modifierTypes } from "#data/data-lists";
import { Button } from "#enums/buttons";
import { GameModes } from "#enums/game-modes";
import { ModifierTier } from "#enums/modifier-tier";
import { MoveId } from "#enums/move-id";
import { SpeciesId } from "#enums/species-id";
import { UiMode } from "#enums/ui-mode";
import { MatchmakerModifier, MoneyTreeModifier } from "#modifiers/modifier";
import { AbilityLearnerModifierType, type CustomModifierSettings } from "#modifiers/modifier-type";
import { updatePlayerMoney } from "#mystery-encounters/encounter-phase-utils";
import { SelectModifierPhase } from "#phases/select-modifier-phase";
import { drawYearEndWishes, queueDueSplicers, YearEndBonusPhase } from "#phases/year-end-bonus-phase";
import { ModifierData } from "#system/modifier-data";
import { GameManager } from "#test/framework/game-manager";
import { initSceneWithoutEncounterPhase } from "#test/utils/game-manager-utils";
import type { OptionSelectModeConfig } from "#types/ui-types";
import type { ModifierSelectUiHandler } from "#ui/modifier-select-ui-handler";
import type { OptionSelectUiHandler } from "#ui/option-select-ui-handler";
import { getModifierType } from "#utils/modifier-utils";
import Phaser from "phaser";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

describe("Year-end bonus", () => {
  let phaserGame: Phaser.Game;
  let game: GameManager;

  beforeAll(() => {
    phaserGame = new Phaser.Game({ type: Phaser.HEADLESS });
  });

  beforeEach(() => {
    game = new GameManager(phaserGame);
    game.scene.gameMode = getGameMode(GameModes.CLASSIC);
    game.scene.setSeed("year-end");
  });

  function choose(label: string) {
    const { scene } = game;
    initSceneWithoutEncounterPhase(scene, [SpeciesId.ABRA, SpeciesId.MAGIKARP]);
    scene.currentBattle.waveIndex = 10;
    for (let i = 0; i < 50; i++) {
      scene.setSeed("bonus-" + i);
      if (drawYearEndWishes().some(w => w.label === label)) {
        break;
      }
    }
    const setMode = vi.spyOn(scene.ui, "setMode").mockResolvedValue();
    const phase = new YearEndBonusPhase();
    vi.spyOn(phase, "end").mockImplementation(() => {});
    phase.start();
    expect(setMode.mock.calls[0][0]).toBe(UiMode.OPTION_SELECT);
    const config = setMode.mock.calls[0][1] as OptionSelectModeConfig;
    expect(config.blockCancelButton).toBe(true);
    expect(config.options).toHaveLength(3);
    const option = config.options.find(o => o.label === label)!;
    option.onHover?.();
    expect(option.handler()).toBe(true);
    expect(phase.end).toHaveBeenCalledOnce();
  }

  async function winAndChoose(label: string) {
    const { scene } = game;
    game.override
      .startingWave(10)
      .battleStyle("single")
      .startingLevel(100)
      .disableTrainerWaves()
      .moveset([MoveId.SPLASH])
      .enemyMoveset(MoveId.SPLASH);
    await game.classicMode.startBattle(SpeciesId.ABRA, SpeciesId.MAGIKARP);
    vi.spyOn(scene.gameData, "saveSystem").mockResolvedValue(true);
    game.move.select(MoveId.SPLASH);
    await game.doKillOpponents();
    await game.phaseInterceptor.to("YearEndBonusPhase", false);
    for (let i = 0; i < 50; i++) {
      scene.setSeed("bonus-" + i);
      if (drawYearEndWishes().some(w => w.label === label)) {
        break;
      }
    }
    await game.phaseInterceptor.to("YearEndBonusPhase");
    expect(scene.ui.mode).toBe(UiMode.OPTION_SELECT);
    const handler = scene.ui.getHandler() as OptionSelectUiHandler;
    const options = handler["config"]!.options;
    expect(options).toHaveLength(3);
    handler.setCursor(options.findIndex(o => o.label === label));
    await vi.waitUntil(() => !handler["blockInput"]);
    expect(handler.processInput(Button.ACTION)).toBe(true);
  }

  it("teaches one ability per round through the actual party and reward menus", async () => {
    await winAndChoose("我要变强");
    const { scene } = game;
    const pokemon = scene.getPlayerParty()[0];
    for (let round = 0; round < 3; round++) {
      await game.phaseInterceptor.to("SelectModifierPhase");
      const reward = scene.ui.getHandler() as ModifierSelectUiHandler;
      expect(reward.options).toHaveLength(3);
      await vi.waitUntil(() => reward["awaitingActionInput"]);
      reward.setRowCursor(1);
      reward.setCursor(0);
      const learner = reward.options[0].modifierTypeOption.type as AbilityLearnerModifierType;
      expect(reward.processInput(Button.ACTION)).toBe(true);
      await vi.waitUntil(() => scene.ui.mode === UiMode.PARTY);
      const party = scene.ui.getHandler();
      party.processInput(Button.ACTION);
      party.processInput(Button.ACTION);
      await vi.waitUntil(() => pokemon.customPokemonData.ability === learner.abilityId);
    }
    await game.toNextWave();
    expect(scene.currentBattle.waveIndex).toBe(11);
  });

  it("offers a splicer after winning wave 10 and continues to wave 11", async () => {
    const { scene } = game;
    await winAndChoose("我要脱单");
    await game.phaseInterceptor.to("SelectModifierPhase");
    const reward = scene.ui.getHandler() as ModifierSelectUiHandler;
    expect(reward.options.map(o => o.modifierTypeOption.type.id)).toEqual(["DNA_SPLICERS"]);
    expect(reward.shopOptionsRows).toHaveLength(0);
    await vi.waitUntil(() => reward["awaitingActionInput"]);
    reward.setRowCursor(1);
    reward.setCursor(0);
    expect(reward.processInput(Button.ACTION)).toBe(true);
    await vi.waitUntil(() => scene.ui.mode === UiMode.PARTY);
    const party = scene.ui.getHandler();
    party.processInput(Button.ACTION);
    party.processInput(Button.ACTION);
    party.setCursor(1);
    party.processInput(Button.ACTION);
    party.processInput(Button.ACTION);
    await vi.waitUntil(() => scene.getPlayerParty()[0].isFusion());
    await game.toNextWave();
    expect(scene.currentBattle.waveIndex).toBe(11);
    expect(game.phaseInterceptor.phaseLog.filter(name => name === "YearEndBonusPhase")).toHaveLength(1);
  });

  it("draws distinct options reproducibly without advancing battle RNG", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) {
      game.scene.setSeed("seed-" + i);
      const state = Phaser.Math.RND.state();
      const options = drawYearEndWishes();
      expect(new Set(options.map(o => o.label)).size).toBe(3);
      expect(drawYearEndWishes()).toEqual(options);
      expect(Phaser.Math.RND.state()).toBe(state);
      for (const o of options) {
        seen.add(o.label);
      }
    }
    expect(seen.size).toBe(5);
  });

  it("doubles income, not spending, and only waives the first enabled reroll per shop", () => {
    const { scene } = game;
    choose("我要发财");
    const tree = scene.modifiers.find(m => m instanceof MoneyTreeModifier)!;
    expect(new ModifierData(tree, true).toModifier(MoneyTreeModifier)?.type.id).toBe("MONEY_TREE");
    scene.money = 0;
    expect(scene.addMoney(125)).toBe(250);
    expect(updatePlayerMoney(100, false, false)).toBe(200);
    updatePlayerMoney(-60, false, false);
    expect(scene.money).toBe(390);
    expect(new SelectModifierPhase().getRerollCost(false)).toBe(0);
    expect(new SelectModifierPhase().getRerollCost(true)).toBe(0);
    expect(new SelectModifierPhase(1).getRerollCost(false)).toBe(500);
    expect(new SelectModifierPhase(0, undefined, { rerollMultiplier: -1 }).getRerollCost(false)).toBe(-1);
    expect(new SelectModifierPhase(0, undefined, { rewardOnly: true }).getRerollCost(false)).toBe(-1);
    scene.currentBattle.waveIndex++;
    expect(new SelectModifierPhase().getRerollCost(false)).toBe(0);
  });

  it("delivers five splicers, saves progress and never advances a missed delivery", () => {
    const { scene } = game;
    choose("我要脱单");
    const queue = vi.spyOn(scene.phaseManager, "unshiftNew");
    const second = scene.getPlayerParty().pop()!;
    expect(queueDueSplicers()).toBe(false);
    scene.getPlayerParty().push(second);
    for (const wave of [11, 55, 100, 145, 190]) {
      scene.currentBattle.waveIndex = wave;
      expect(queueDueSplicers()).toBe(true);
      expect(queueDueSplicers()).toBe(false);
      const settings = queue.mock.calls.at(-1)![3] as CustomModifierSettings;
      expect(settings.guaranteedModifierTypeOptions?.[0].type.id).toBe("DNA_SPLICERS");
      const item = scene.modifiers.find(m => m instanceof MatchmakerModifier)!;
      scene.modifiers = [new ModifierData(item, true).toModifier(MatchmakerModifier)!];
      scene.currentBattle.waveIndex = wave === 11 ? 54 : wave + 44;
      expect(queueDueSplicers()).toBe(false);
    }
    expect(queue).toHaveBeenCalledTimes(5);
  });

  it.each([
    ["我要躺平", "LABOR_LAW", 1],
    ["我要躺平", "PENSION_INSURANCE", 2],
    ["我要欧气", "SHINY_CHARM", 2],
  ] as const)("%s grants %s x%i", (name, id, count) => {
    choose(name);
    expect(game.scene.modifiers.find(m => m.type.id === id)?.stackCount).toBe(count);
  });

  it("offers three consecutive independent trios of usable yellow or red learners", () => {
    const { scene } = game;
    const queue = vi.spyOn(scene.phaseManager, "unshiftNew");
    choose("我要变强");
    const rounds = queue.mock.calls.filter(c => c[0] === "SelectModifierPhase");
    expect(rounds).toHaveLength(3);
    const seen = new Set<number>();
    for (const round of rounds) {
      const settings = round[3] as CustomModifierSettings;
      expect(settings.rewardOnly).toBe(true);
      const options = new SelectModifierPhase(0, undefined, settings).getModifierTypeOptions(3);
      expect(options).toHaveLength(3);
      for (const option of options) {
        const type = option.type as AbilityLearnerModifierType;
        expect(type).toBeInstanceOf(AbilityLearnerModifierType);
        expect([ModifierTier.ULTRA, ModifierTier.ROGUE]).toContain(type.tier);
        expect(excludedLearnerAbilities.has(type.abilityId)).toBe(false);
        seen.add(type.abilityId);
      }
      const pokemon = scene.getPlayerParty()[0];
      const type = options[0].type as AbilityLearnerModifierType;
      expect(scene.addModifier(type.newModifier(pokemon, 0))).toBe(true);
      expect(pokemon.customPokemonData.learnedAbilities).toContain(type.abilityId);
    }
    expect(seen.size).toBe(9);
  });

  it("doubles only ordinary wild rolls, keeps overrides and stacks charms", async () => {
    await game.classicMode.startBattle(SpeciesId.ABRA);
    const { scene } = game;
    const enemy = game.field.getEnemyPokemon();
    function roll(value: number, threshold?: number) {
      enemy.id = value ^ scene.gameData.trainerId ^ scene.gameData.secretId;
      return enemy.trySetShiny(threshold);
    }
    expect(roll(4095)).toBe(true);
    expect(roll(4096)).toBe(false);
    expect(roll(512, 512)).toBe(false);
    scene.addModifier(getModifierType(modifierTypes.SHINY_CHARM).newModifier());
    expect(roll(16383)).toBe(true);
    expect(roll(16384)).toBe(false);
    vi.spyOn(enemy, "hasTrainer").mockReturnValue(true);
    expect(roll(511)).toBe(true);
    expect(roll(512)).toBe(false);
  });
});
