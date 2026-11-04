import { AbilityId } from "#enums/ability-id";
import { MoveId } from "#enums/move-id";
import { PokemonType } from "#enums/pokemon-type";
import { SpeciesId } from "#enums/species-id";
import { PokemonData } from "#system/pokemon-data";
import { GameManager } from "#test/framework/game-manager";
import Phaser from "phaser";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

describe("Baolilong fusion", () => {
  let phaserGame: Phaser.Game;
  let game: GameManager;
  beforeAll(() => {
    phaserGame = new Phaser.Game({ type: Phaser.HEADLESS });
  });
  beforeEach(() => {
    game = new GameManager(phaserGame);
    game.override
      .battleStyle("single")
      .moveset(MoveId.TACKLE)
      .startingLevel(100)
      .enemySpecies(SpeciesId.BLISSEY)
      .enemyLevel(1000)
      .enemyAbility(AbilityId.BALL_FETCH)
      .enemyMoveset(MoveId.SPLASH)
      .criticalHits(false);
  });

  it.each([true, false])("keeps stats, types and Bao Bao strikes as primary=%s", async primary => {
    const species: [SpeciesId, SpeciesId] = primary
      ? [SpeciesId.BAOLILONG, SpeciesId.GYARADOS]
      : [SpeciesId.GYARADOS, SpeciesId.BAOLILONG];
    await game.classicMode.startBattle(...species);
    const [main, partner] = game.scene.getPlayerParty();
    const expectedStats = main.calculateBaseStats().map((stat, i) => Math.max(stat, partner.calculateBaseStats()[i]));
    main.fuse(partner);
    await main.loadAssets();
    expect(game.scene.getPlayerParty()).toHaveLength(1);
    expect(main.calculateBaseStats()).toEqual(expectedStats);
    expect(main.calculateBaseStats()[0]).toBe(490);
    expect(new Set(main.getTypes())).toEqual(new Set([PokemonType.WATER, PokemonType.ICE, PokemonType.FLYING]));
    expect(main.hasAbility(AbilityId.KUAI_LAI_BAO_BAO)).toBe(true);
    expect(main.hasAbility(AbilityId.GALE_WINGS)).toBe(true);
    expect(main.isTmCompatible(MoveId.BOUNCY_BUBBLE)).toBe(true);
    main.hp = main.getMaxHp();
    const damage = vi.spyOn(game.field.getEnemyPokemon(), "damage");
    game.move.select(MoveId.TACKLE);
    await game.phaseInterceptor.to("TurnEndPhase", false);
    expect(main.turnData.hitCount).toBe(7);
    expect(damage).toHaveBeenCalledTimes(7);
    const restored = new PokemonData(JSON.parse(JSON.stringify(new PokemonData(main)))).toPokemon();
    expect(restored.species.speciesId).toBe(species[0]);
    expect(restored.fusionSpecies?.speciesId).toBe(species[1]);
    expect(restored.hasAbility(AbilityId.KUAI_LAI_BAO_BAO)).toBe(true);
    await main.unfuse();
    expect(main.isFusion()).toBe(false);
    expect(main.hasAbility(AbilityId.KUAI_LAI_BAO_BAO)).toBe(primary);
  });
});
