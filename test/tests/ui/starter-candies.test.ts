import { speciesDataRegistry } from "#app/global-species-data-registry";
import { getPassiveCandyCount } from "#balance/starters";
import { Passive } from "#enums/passive";
import { SpeciesId } from "#enums/species-id";
import { UiMode } from "#enums/ui-mode";
import { GameManager } from "#test/framework/game-manager";
import { initSceneWithoutEncounterPhase } from "#test/utils/game-manager-utils";
import type { OptionSelectItem } from "#types/ui-types";
import { StarterSelectUiHandler } from "#ui/starter-select-ui-handler";
import i18next from "i18next";
import Phaser from "phaser";
import { expect, it, vi } from "vitest";

it("unlocks and enables a passive once through the starter's Use Candies submenu", async () => {
  const game = new GameManager(new Phaser.Game({ type: Phaser.HEADLESS }));
  const id = SpeciesId.BULBASAUR;
  initSceneWithoutEncounterPhase(game.scene, [id]);
  const { ui, gameData } = game.scene;
  const handler = ui.handlers.find(h => h instanceof StarterSelectUiHandler) as StarterSelectUiHandler;
  handler["lastStarterId"] = id;
  handler["starterPreferences"] = {};
  handler["originalStarterPreferences"] = {};
  handler["setStarterDetails"] = vi.fn();
  vi.spyOn(gameData, "saveSystem").mockResolvedValue(true);
  vi.spyOn(ui, "setMode").mockResolvedValue();
  const menus = vi.spyOn(ui, "setModeWithoutClear").mockResolvedValue();
  const starter = gameData.starterData[id];
  const cost = getPassiveCandyCount(speciesDataRegistry.getStarterEconomyCost(id));
  starter.passiveAttr = 0;
  starter.candyCount = cost + 1;

  const openCandies = async (): Promise<OptionSelectItem[]> => {
    menus.mockClear();
    handler["openPokemonMenu"]();
    const options: OptionSelectItem[] = menus.mock.calls[0][1].options;
    const useCandies = options.find(option => option.label === i18next.t("starterSelectUiHandler:useCandies"));
    expect(useCandies?.handler()).toBe(true);
    await Promise.resolve();
    expect(menus.mock.calls[1][0]).toBe(UiMode.OPTION_SELECT);
    return menus.mock.calls[1][1].options;
  };

  const label = `×${cost} ${i18next.t("starterSelectUiHandler:unlockPassive")}`;
  const unlock = (await openCandies()).find(option => option.label === label);
  expect(unlock).toBeDefined();
  expect(unlock?.handler()).toBe(true);
  expect(starter.candyCount).toBe(1);
  expect(starter.passiveAttr).toBe(Passive.UNLOCKED | Passive.ENABLED);
  expect(await openCandies()).not.toContainEqual(expect.objectContaining({ label }));
});
