import { speciesDataRegistry } from "#app/global-species-data-registry";
import { allMoves } from "#data/data-lists";
import { AbilityId } from "#enums/ability-id";
import { BattlerIndex } from "#enums/battler-index";
import { MoveCategory } from "#enums/move-category";
import { MoveId } from "#enums/move-id";
import { MoveTarget } from "#enums/move-target";
import { PokemonType } from "#enums/pokemon-type";
import { SpeciesId } from "#enums/species-id";
import { Stat } from "#enums/stat";
import type { Pokemon } from "#field/pokemon";
import { GameManager } from "#test/framework/game-manager";
import Phaser from "phaser";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const id = MoveId.ROLLING_SPHEAL;

/** Control only accuracy rolls, leaving damage and other battle rolls unchanged. */
function accuracyRolls(pokemon: Pokemon, rolls: number[]) {
  const remaining = [...rolls];
  const original = pokemon.randBattleSeedInt.bind(pokemon);
  vi.spyOn(pokemon, "randBattleSeedInt").mockImplementation((range, min = 0) =>
    range === 100 ? (remaining.shift() ?? 99) : original(range, min),
  );
  return remaining;
}

describe("Moves - Rolling Spheal", () => {
  let phaserGame: Phaser.Game;
  let game: GameManager;

  beforeAll(() => {
    phaserGame = new Phaser.Game({ type: Phaser.HEADLESS });
  });

  beforeEach(() => {
    game = new GameManager(phaserGame);
    game.override
      .battleStyle("single")
      .moveset([id, MoveId.SPLASH])
      .ability(AbilityId.BALL_FETCH)
      .hasPassiveAbility(false)
      .startingLevel(50)
      .criticalHits(false)
      .enemySpecies(SpeciesId.SNORLAX)
      .enemyLevel(200)
      .enemyAbility(AbilityId.BALL_FETCH)
      .enemyMoveset(MoveId.SPLASH);
  });

  it("registers the specified move and teaches both partner forms at level 64", () => {
    const move = allMoves[id];
    expect(move.name).toBe("滚滚豹球");
    expect(move.type).toBe(PokemonType.NORMAL);
    expect(move.category).toBe(MoveCategory.PHYSICAL);
    expect(move.power).toBe(80);
    expect(move.accuracy).toBe(80);
    expect(move.pp).toBe(15);
    expect(move.moveTarget).toBe(MoveTarget.ALL_NEAR_ENEMIES);
    for (const formIndex of [0, 1]) {
      expect(speciesDataRegistry.getLevelMoves(SpeciesId.PARTNER_SPHEAL, formIndex)).toContainEqual([64, id]);
    }
  });

  it.each([
    { label: "both hit", rolls: [0, 0], hits: 2 },
    { label: "first misses", rolls: [99, 0], hits: 1 },
    { label: "second misses", rolls: [0, 99], hits: 1 },
    { label: "both miss", rolls: [99, 99], hits: 0 },
  ])("independently resolves both rounds when $label", async ({ rolls, hits }) => {
    await game.classicMode.startBattle(SpeciesId.PARTNER_SPHEAL);
    const player = game.field.getPlayerPokemon();
    const enemy = game.field.getEnemyPokemon();
    const remaining = accuracyRolls(player, rolls);
    const damage = vi.spyOn(enemy, "getAttackDamage");
    const stages = vi.spyOn(player, "setStatStage");

    game.move.select(id);
    await game.toNextTurn();

    expect(remaining).toEqual([]);
    expect(damage).toHaveBeenCalledTimes(hits);
    expect(stages.mock.calls.filter(([stat]) => stat === Stat.SPD).map(([, value]) => value)).toEqual([1, 2]);
    expect(player.getStatStage(Stat.SPD)).toBe(2);
    expect(player.getMoveset().find(move => move.moveId === id)!.ppUsed).toBe(1);
  });

  it("rolls four separate checks in doubles and boosts twice without hitting its ally", async () => {
    game.override.battleStyle("double");
    await game.classicMode.startBattle(SpeciesId.PARTNER_SPHEAL, SpeciesId.SQUIRTLE);
    const [player, ally] = game.scene.getPlayerField();
    const [left, right] = game.scene.getEnemyField();
    const allyHp = ally.hp;
    const remaining = accuracyRolls(player, [0, 99, 99, 0]);
    const leftDamage = vi.spyOn(left, "getAttackDamage");
    const rightDamage = vi.spyOn(right, "getAttackDamage");
    const allyDamage = vi.spyOn(ally, "getAttackDamage");
    game.move.select(id, BattlerIndex.PLAYER);
    game.move.select(MoveId.SPLASH, BattlerIndex.PLAYER_2);
    await game.toNextTurn();

    expect(remaining).toEqual([]);
    expect(leftDamage).toHaveBeenCalledTimes(1);
    expect(rightDamage).toHaveBeenCalledTimes(1);
    expect(allyDamage).not.toHaveBeenCalled();
    expect(ally.hp).toBe(allyHp);
    expect(player.getStatStage(Stat.SPD)).toBe(2);
  });

  it("keeps separate accuracy checks even with Skill Link", async () => {
    game.override.ability(AbilityId.SKILL_LINK);
    await game.classicMode.startBattle(SpeciesId.PARTNER_SPHEAL);
    const player = game.field.getPlayerPokemon();
    const enemy = game.field.getEnemyPokemon();
    const remaining = accuracyRolls(player, [0, 99]);
    const damage = vi.spyOn(enemy, "getAttackDamage");
    game.move.select(id);
    await game.toNextTurn();
    expect(remaining).toEqual([]);
    expect(damage).toHaveBeenCalledTimes(1);
    expect(player.getStatStage(Stat.SPD)).toBe(2);
  });

  it("uses 100 base power and always hits in G-Max despite Hustle and accuracy stages", async () => {
    game.override.ability(AbilityId.HUSTLE).starterForms({ [SpeciesId.PARTNER_SPHEAL]: 1 });
    await game.classicMode.startBattle(SpeciesId.PARTNER_SPHEAL);
    const player = game.field.getPlayerPokemon();
    const enemy = game.field.getEnemyPokemon();
    player.setStatStage(Stat.ACC, -6);
    enemy.setStatStage(Stat.EVA, 6);
    const accuracy = vi.spyOn(player, "getAccuracyMultiplier");
    const damage = vi.spyOn(enemy, "getAttackDamage");
    const move = allMoves[id];
    expect(move.calculateBattlePower(player, enemy)).toBe(100);
    expect(move.calculateBattleAccuracy(player, enemy)).toBe(-1);
    game.move.select(id);
    await game.toNextTurn();
    expect(accuracy).not.toHaveBeenCalled();
    expect(damage).toHaveBeenCalledTimes(2);
    expect(player.getStatStage(Stat.SPD)).toBe(2);
    expect(player.getMoveset().find(move => move.moveId === id)!.ppUsed).toBe(1);
    expect(move.power).toBe(80);
    expect(move.accuracy).toBe(80);
  });

  it.each([0, 1])("retains Refrigerate conversion, boost and Ice STAB in form %s", async formIndex => {
    game.override
      .hasPassiveAbility(true)
      .passiveAbility(AbilityId.REFRIGERATE)
      .starterForms({ [SpeciesId.PARTNER_SPHEAL]: formIndex });
    await game.classicMode.startBattle(SpeciesId.PARTNER_SPHEAL);
    const player = game.field.getPlayerPokemon();
    const enemy = game.field.getEnemyPokemon();
    const move = allMoves[id];
    expect(player.getMoveType(move)).toBe(PokemonType.ICE);
    expect(move.calculateBattlePower(player, enemy)).toBe(formIndex === 0 ? 96 : 120);
    expect(enemy.calculateStabMultiplier(player, move, false, true)).toBe(1.5);
    expect(move.calculateBattleAccuracy(player, enemy)).toBe(formIndex === 0 ? 80 : -1);
  });

  it.each(["immunity", "protection"])("still boosts twice when both rounds fail through %s", async failure => {
    if (failure === "immunity") {
      game.override.enemySpecies(SpeciesId.GENGAR);
    } else {
      game.override.enemyMoveset(MoveId.PROTECT);
    }
    await game.classicMode.startBattle(SpeciesId.PARTNER_SPHEAL);
    const player = game.field.getPlayerPokemon();
    const enemy = game.field.getEnemyPokemon();
    const hp = enemy.hp;
    game.move.select(id);
    await game.toNextTurn();
    expect(enemy.hp).toBe(hp);
    expect(player.getStatStage(Stat.SPD)).toBe(2);
  });

  it("caps the per-round boosts at +6", async () => {
    await game.classicMode.startBattle(SpeciesId.PARTNER_SPHEAL);
    const player = game.field.getPlayerPokemon();
    player.setStatStage(Stat.SPD, 5);
    accuracyRolls(player, [99, 99]);
    game.move.select(id);
    await game.toNextTurn();
    expect(player.getStatStage(Stat.SPD)).toBe(6);
  });

  it("finishes its second speed boost after the first round defeats the last target", async () => {
    game.override.ability(AbilityId.NO_GUARD).startingLevel(100).enemySpecies(SpeciesId.MAGIKARP).enemyLevel(5);
    await game.classicMode.startBattle(SpeciesId.PARTNER_SPHEAL);
    const player = game.field.getPlayerPokemon();
    const enemy = game.field.getEnemyPokemon();
    const damage = vi.spyOn(enemy, "getAttackDamage");
    game.move.select(id);
    await game.phaseInterceptor.to("VictoryPhase", false);
    expect(enemy.isFainted()).toBe(true);
    expect(damage).toHaveBeenCalledTimes(1);
    expect(player.getStatStage(Stat.SPD)).toBe(2);
    expect(player.getMoveset().find(move => move.moveId === id)!.ppUsed).toBe(1);
  });

  it("keeps attacking the remaining original enemy after the other enemy faints", async () => {
    game.override.battleStyle("double").ability(AbilityId.NO_GUARD);
    await game.classicMode.startBattle(SpeciesId.PARTNER_SPHEAL, SpeciesId.SQUIRTLE);
    const player = game.field.getPlayerPokemon();
    const [left, right] = game.scene.getEnemyField();
    left.hp = 1;
    const leftDamage = vi.spyOn(left, "getAttackDamage");
    const rightDamage = vi.spyOn(right, "getAttackDamage");

    game.move.select(id, BattlerIndex.PLAYER);
    game.move.select(MoveId.SPLASH, BattlerIndex.PLAYER_2);
    await game.toNextTurn();

    expect(left.isFainted()).toBe(true);
    expect(leftDamage).toHaveBeenCalledTimes(1);
    expect(rightDamage).toHaveBeenCalledTimes(2);
    expect(player.getStatStage(Stat.SPD)).toBe(2);
  });

  it("stops later rounds when Rough Skin knocks out the attacker", async () => {
    game.override.ability(AbilityId.NO_GUARD).enemyAbility(AbilityId.ROUGH_SKIN);
    await game.classicMode.startBattle(SpeciesId.PARTNER_SPHEAL, SpeciesId.SQUIRTLE);
    const player = game.field.getPlayerPokemon();
    const enemy = game.field.getEnemyPokemon();
    player.hp = 1;
    const damage = vi.spyOn(enemy, "getAttackDamage");
    const stages = vi.spyOn(player, "setStatStage");

    game.move.select(id);
    await game.phaseInterceptor.to("SwitchPhase", false);

    expect(player.isFainted()).toBe(true);
    expect(damage).toHaveBeenCalledTimes(1);
    expect(stages.mock.calls.filter(([stat]) => stat === Stat.SPD)).toEqual([]);
    expect(player.getMoveset().find(move => move.moveId === id)!.ppUsed).toBe(1);
  });
});
