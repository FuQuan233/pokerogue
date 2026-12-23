import { globalScene } from "#app/global-scene";
import { BattlePhase } from "#phases/battle-phase";
import { queueDueSplicers } from "#phases/year-end-bonus-phase";

export class NewBattlePhase extends BattlePhase {
  public readonly phaseName = "NewBattlePhase";
  start() {
    super.start();

    globalScene.phaseManager.removeAllPhasesOfType("NewBattlePhase");

    // Also covers non-battle encounters and escapes on a delivery wave.
    if (queueDueSplicers()) {
      globalScene.phaseManager.unshiftNew("NewBattlePhase");
    } else {
      globalScene.newBattle();
    }

    this.end();
  }
}
