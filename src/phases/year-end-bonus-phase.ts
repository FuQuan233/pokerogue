import { globalScene } from "#app/global-scene";
import { modifierTypes } from "#data/data-lists";
import { GameModes } from "#enums/game-modes";
import { ModifierTier } from "#enums/modifier-tier";
import { UiMode } from "#enums/ui-mode";
import { MatchmakerModifier } from "#modifiers/modifier";
import {
  AbilityLearnerModifierType,
  getLearnableAbilityIds,
  type ModifierTypeKeys,
  ModifierTypeOption,
} from "#modifiers/modifier-type";
import { BattlePhase } from "#phases/battle-phase";
import type { OptionSelectModeConfig } from "#types/ui-types";
import { randSeedShuffle } from "#utils/common";
import { getModifierType } from "#utils/modifier-utils";

const wishes = [
  { label: "我要发财", description: "获得发财树，金币收入翻倍，每间商店首次刷新免费。", rewards: ["MONEY_TREE"] },
  { label: "我要脱单", description: "获得基因之楔，此后每45关再获得一个。队员不足时顺延。", rewards: ["MATCHMAKER"] },
  {
    label: "我要躺平",
    description: "获得《劳动法》和两份养老保险。",
    rewards: ["LABOR_LAW", "PENSION_INSURANCE", "PENSION_INSURANCE"],
  },
  { label: "我要变强", description: "从黄色或红色特性学习器中三选一，连续选择三次。", rewards: [] },
  { label: "我要欧气", description: "获得两枚闪耀护符。", rewards: ["SHINY_CHARM", "SHINY_CHARM"] },
] as const satisfies readonly { label: string; description: string; rewards: readonly ModifierTypeKeys[] }[];

/** Draw once per run, independent of the battle RNG and subsequent shop seed resets. */
export function drawYearEndWishes() {
  const options = [...wishes];
  globalScene.executeWithSeedOffset(() => randSeedShuffle(options), 2027);
  return options.slice(0, 3);
}

export function drawYearEndLearners(): ModifierTypeOption[][] {
  const party = globalScene.getPlayerParty();
  const ids = getLearnableAbilityIds(ModifierTier.ULTRA, ModifierTier.ROGUE).filter(id =>
    party.some(p => !p.getAllAbilities().some(a => a.id === id)),
  );
  globalScene.executeWithSeedOffset(() => randSeedShuffle(ids), 2028);
  return [0, 3, 6].map(start =>
    ids.slice(start, start + 3).map(id => {
      const type = new AbilityLearnerModifierType(id);
      type.id = type.tier === ModifierTier.ROGUE ? "ABILITY_LEARNER_ROGUE" : "ABILITY_LEARNER_ULTRA";
      return new ModifierTypeOption(type, 0);
    }),
  );
}

function queueChoice(options: ModifierTypeOption[]): void {
  globalScene.phaseManager.unshiftNew("SelectModifierPhase", 0, undefined, {
    guaranteedModifierTypeOptions: options,
    rewardOnly: true,
  });
}

/** Splicers are used on receipt. Keep the original cadence even when a delivery is deferred. */
export function queueDueSplicers(): boolean {
  if (globalScene.gameMode.modeId !== GameModes.CLASSIC || !globalScene.currentBattle) {
    return false;
  }
  const subscription = globalScene.findModifier(m => m instanceof MatchmakerModifier);
  if (!(subscription instanceof MatchmakerModifier) || globalScene.currentBattle.waveIndex < subscription.nextWave) {
    return false;
  }
  const splicers = modifierTypes.DNA_SPLICERS();
  if (globalScene.getPlayerParty().filter(p => !splicers.selectFilter?.(p)).length < 2) {
    return false;
  }
  subscription.nextWave += 45;
  splicers.id = "DNA_SPLICERS";
  splicers.setTier(ModifierTier.ROGUE);
  queueChoice([new ModifierTypeOption(splicers, 0)]);
  return true;
}

export class YearEndBonusPhase extends BattlePhase {
  public readonly phaseName = "YearEndBonusPhase";

  override start(): void {
    super.start();
    const config: OptionSelectModeConfig = {
      blockCancelButton: true,
      inputDelay: 500,
      yOffset: 48,
      options: drawYearEndWishes().map(wish => ({
        label: wish.label,
        onHover: () => globalScene.ui.showText(`年终奖 · 三选一  ${wish.description}`, { delay: 0 }),
        handler: () => {
          globalScene.ui.clearText();
          globalScene.ui.setMode(UiMode.MESSAGE);
          if (wish.rewards.length === 0) {
            for (const round of drawYearEndLearners()) {
              queueChoice(round);
            }
          } else {
            for (const id of wish.rewards) {
              const type = getModifierType(modifierTypes[id]);
              type.withTierFromPool();
              globalScene.addModifier(type.newModifier(), false, true);
            }
            globalScene.phaseManager.queueMessage(`${wish.label}！${wish.description}`, { prompt: true });
          }
          this.end();
          return true;
        },
      })),
    };
    globalScene.ui.setMode(UiMode.OPTION_SELECT, config);
  }
}
