import { defaultStarterSpecies } from "#app/constants";
import { speciesDataRegistry } from "#app/global-species-data-registry";
import { speciesEggMoves } from "#balance/egg-moves";
import { EvolutionItem } from "#balance/pokemon-evolutions";
import { getTmNumber, tmPoolTiers } from "#balance/tm-pool-tiers";
import { allMoves, modifierTypes } from "#data/data-lists";
import { getPartnerSphealAtlas } from "#data/partner-spheal-assets";
import { AbilityId } from "#enums/ability-id";
import { DexAttr } from "#enums/dex-attr";
import { FormChangeItem } from "#enums/form-change-item";
import { ModifierTier } from "#enums/modifier-tier";
import { MoveId } from "#enums/move-id";
import { PokemonType } from "#enums/pokemon-type";
import { SpeciesFormKey } from "#enums/species-form-key";
import { SpeciesId } from "#enums/species-id";
import type { EvolutionItemModifier, PokemonFormChangeItemModifier } from "#modifiers/modifier";
import {
  EvolutionItemModifierType,
  type FormChangeItemModifierType,
  getFormChangeItemPool,
  type TmModifierType,
} from "#modifiers/modifier-type";
import { variantData } from "#sprites/variant";
import { GameData } from "#system/game-data";
import { PokemonData } from "#system/pokemon-data";
import { GameManager } from "#test/framework/game-manager";
import * as Utils from "#utils/common";
import Phaser from "phaser";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const id = SpeciesId.PARTNER_SPHEAL;

describe("Partner Spheal", () => {
  let phaserGame: Phaser.Game;
  let game: GameManager;

  beforeAll(() => {
    phaserGame = new Phaser.Game({ type: Phaser.HEADLESS });
  });

  beforeEach(() => {
    game = new GameManager(phaserGame);
    game.override
      .battleStyle("single")
      .moveset(MoveId.SPLASH)
      .criticalHits(false)
      .enemySpecies(SpeciesId.MAGIKARP)
      .enemyAbility(AbilityId.BALL_FETCH)
      .enemyMoveset(MoveId.SPLASH);
  });

  it("registers the specified independent starter, battle stats, abilities and learnsets", () => {
    const data = speciesDataRegistry.getSpeciesData(id);
    const source = speciesDataRegistry.getSpeciesData(SpeciesId.SPHEAL);
    expect(speciesDataRegistry.getStarter(id)).toBe(id);
    expect(speciesDataRegistry.getPrevolution(id)).toBeNull();
    expect(speciesDataRegistry.getStarterCost(id)).toBe(speciesDataRegistry.getStarterCost(SpeciesId.SPHEAL));
    expect(speciesDataRegistry.getStarterEconomyCost(id)).toBe(
      speciesDataRegistry.getStarterEconomyCost(SpeciesId.SPHEAL),
    );
    expect(speciesDataRegistry.getEggTier(id)).toBe(speciesDataRegistry.getEggTier(SpeciesId.SPHEAL));
    expect(data.species.getName()).toBe("搭档海豹球");
    expect(data.species.baseStats).toEqual([80, 80, 80, 80, 80, 25]);
    expect(data.species.baseTotal).toBe(425);
    expect(data.levelMoves).toEqual([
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
    ]);
    expect(data.tms).toEqual(expect.arrayContaining(source.tms));
    expect(speciesEggMoves[id]).toEqual([MoveId.BELLY_DRUM, MoveId.TRICK_ROOM, MoveId.ZIPPY_ZAP, MoveId.FISHIOUS_REND]);
    expect(data.species.forms).toHaveLength(2);
    expect(data.species.forms[0].isStarterSelectable).toBe(true);
    expect(data.species.forms[1].isStarterSelectable).toBe(false);
    for (const [formIndex, form] of data.species.forms.entries()) {
      expect(form.baseStats).toEqual(formIndex === 0 ? [80, 80, 80, 80, 80, 25] : [100, 100, 100, 100, 100, 25]);
      expect(form.baseTotal).toBe(formIndex === 0 ? 425 : 525);
      expect(form.getPassiveAbility()).toBe(AbilityId.REFRIGERATE);
      expect([form.ability1, form.ability2, form.abilityHidden]).toEqual([
        AbilityId.THICK_FAT,
        AbilityId.FLUFFY,
        AbilityId.HUSTLE,
      ]);
      expect(speciesDataRegistry.getLevelMoves(id, formIndex)).toEqual(data.levelMoves);
      for (const key of ["type1", "type2", "height", "weight"] as const) {
        expect(form[key], key).toBe(source.species[key]);
      }
    }
  });

  it("adds every Water and Ice TM to both forms without expanding ordinary Spheal", () => {
    const typedMoves = allMoves.filter(move => move.type === PokemonType.WATER || move.type === PokemonType.ICE);
    const sourceTms = speciesDataRegistry.getTms(SpeciesId.SPHEAL);
    for (const formIndex of [0, 1]) {
      const tms = speciesDataRegistry.getTms(id, formIndex);
      expect(tms).toEqual(expect.arrayContaining(typedMoves.map(move => move.id)));
      expect(tms).toEqual(expect.arrayContaining(sourceTms));
      expect(new Set(tms).size).toBe(tms.length);
      for (const move of typedMoves) {
        expect(tmPoolTiers[move.id], MoveId[move.id]).toBeDefined();
        expect(getTmNumber(move.id), MoveId[move.id]).not.toBeNull();
      }
    }
    expect(sourceTms).not.toContain(MoveId.BOUNCY_BUBBLE);
    expect(sourceTms).not.toContain(MoveId.FREEZE_DRY);
    console.log("Partner Spheal TM audit", {
      water: typedMoves.filter(move => move.type === PokemonType.WATER).length,
      ice: typedMoves.filter(move => move.type === PokemonType.ICE).length,
      implemented: typedMoves.filter(move => !move.isUnimplemented).length,
      unimplemented: typedMoves.filter(move => move.isUnimplemented).length,
      added: typedMoves.filter(move => !sourceTms.includes(move.id)).length,
    });
  });

  it.each([0, 1])("can roll and learn new TMs, including future level moves, in form %s", async formIndex => {
    game.override.startingLevel(5).starterForms({ [id]: formIndex });
    await game.classicMode.startBattle(id);
    const pokemon = game.field.getPlayerPokemon();
    expect(pokemon.formIndex).toBe(formIndex);
    const rng = vi.spyOn(Utils, "randSeedInt");
    try {
      for (const move of [MoveId.BOUNCY_BUBBLE, MoveId.FREEZE_DRY, MoveId.SURF]) {
        const tier = tmPoolTiers[move];
        const candidates = pokemon
          .getCompatibleTms(true, true, true)
          .filter(candidate => tmPoolTiers[candidate] === tier && !allMoves[candidate].isUnimplemented);
        expect(candidates, MoveId[move]).toContain(move);
        rng.mockReturnValueOnce(candidates.indexOf(move));
        const factory =
          tier === ModifierTier.COMMON
            ? modifierTypes.TM_COMMON
            : tier === ModifierTier.GREAT
              ? modifierTypes.TM_GREAT
              : modifierTypes.TM_ULTRA;
        const tm = factory().generateType([pokemon]) as TmModifierType;
        expect(tm.moveId).toBe(move);
        expect(tm.selectFilter!(pokemon)).toBeNull();
        await game.scene.addModifier(tm.newModifier(pokemon)!);
        game.move.select(MoveId.SPLASH);
        await game.toNextTurn();
        expect(pokemon.getMoveset().some(knownMove => knownMove.moveId === move)).toBe(true);
        expect(pokemon.usedTMs).toContain(move);
      }
    } finally {
      rng.mockRestore();
    }
  });

  it("unlocks for a fresh account without unlocking Spheal or optional upgrades", () => {
    const data = new GameData(true);
    expect(defaultStarterSpecies).toContain(id);
    expect(data.dexData[id].caughtAttr).not.toBe(0n);
    expect(data.dexData[id]).not.toBe(data.dexData[SpeciesId.SPHEAL]);
    expect(data.starterData[id]).not.toBe(data.starterData[SpeciesId.SPHEAL]);
    expect(data.starterData[id].abilityAttr).toBe(1);
    expect(data.starterData[id].passiveAttr).toBe(0);
    expect(data.starterData[id].eggMoves).toBe(0);
    expect(data.getSpeciesStarterValue(id)).toBe(speciesDataRegistry.getStarterCost(SpeciesId.SPHEAL));
  });

  it("adds the unlocked starter when importing an account from before it existed", async () => {
    await game.importData("./test/utils/saves/everything.prsv");
    expect(game.scene.gameData.starterData[id]).toBeDefined();
    expect(game.scene.gameData.dexData[id].caughtAttr).not.toBe(0n);
  });

  it("cannot evolve by level or Spheal Stone while ordinary Spheal keeps its routes", async () => {
    game.override.startingLevel(100);
    await game.classicMode.startBattle(id);
    const pokemon = game.field.getPlayerPokemon();
    expect(speciesDataRegistry.getEvolutions(id)).toEqual([]);
    expect(pokemon.getEvolution()).toBeNull();
    const stone = new EvolutionItemModifierType(EvolutionItem.SPHEAL_STONE);
    expect(stone.selectFilter!(pokemon)).not.toBeNull();
    expect((stone.newModifier(pokemon) as EvolutionItemModifier).apply(pokemon)).toBe(false);
    expect(speciesDataRegistry.getEvolutions(SpeciesId.SPHEAL).map(evolution => evolution.speciesId)).toEqual(
      expect.arrayContaining([SpeciesId.SEALEO, SpeciesId.BAOLILONG]),
    );
  });

  it("uses the normal Dynamax Band and Max Mushrooms flow and can revert", async () => {
    await game.classicMode.startBattle(id);
    const pokemon = game.field.getPlayerPokemon();
    expect(pokemon.getFormKey()).toBe("");
    expect(getFormChangeItemPool([pokemon], true)).not.toContain(FormChangeItem.MAX_MUSHROOMS);
    await game.scene.addModifier(modifierTypes.DYNAMAX_BAND().newModifier()!);
    expect(getFormChangeItemPool([pokemon], true)).toContain(FormChangeItem.MAX_MUSHROOMS);
    const mushrooms = modifierTypes.RARE_FORM_CHANGE_ITEM().generateType([pokemon]) as FormChangeItemModifierType;
    expect(mushrooms.formChangeItem).toBe(FormChangeItem.MAX_MUSHROOMS);
    expect(mushrooms.selectFilter!(pokemon)).toBeNull();
    const heldMushrooms = mushrooms.newModifier(pokemon) as PokemonFormChangeItemModifier;
    await game.scene.addModifier(heldMushrooms);
    game.move.select(MoveId.SPLASH);
    await game.toNextTurn();
    expect(pokemon.getFormKey()).toBe(SpeciesFormKey.GIGANTAMAX);
    expect(pokemon.isMax()).toBe(true);
    expect(pokemon.getEvolution()).toBeNull();
    const restored = new PokemonData(JSON.parse(JSON.stringify(new PokemonData(pokemon)))).toPokemon();
    expect(restored.species.speciesId).toBe(id);
    expect(restored.getFormKey()).toBe(SpeciesFormKey.GIGANTAMAX);
    expect(restored.getBattleSpriteAtlasPath()).toBe(pokemon.getBattleSpriteAtlasPath());
    heldMushrooms.active = false;
    expect(heldMushrooms.apply(pokemon, false)).toBe(true);
    game.move.select(MoveId.SPLASH);
    await game.toNextTurn();
    expect(pokemon.getFormKey()).toBe("");
    expect(pokemon.isMax()).toBe(false);
    expect(pokemon.species.speciesId).toBe(id);
  });

  it("uses new normal G-Max art while retaining Spheal's other sprites, icons, variants and cry", () => {
    const species = speciesDataRegistry.getSpecies(id);
    const source = speciesDataRegistry.getSpecies(SpeciesId.SPHEAL);
    expect(species.hasVariants()).toBe(source.hasVariants());
    for (const formIndex of [0, 1]) {
      for (const form of [species, species.forms[formIndex]]) {
        expect(form.getCryKey(formIndex)).toBe(source.getCryKey(0));
        expect(form.getVariantDataIndex(formIndex)).toBe(source.getVariantDataIndex(0));
        for (const female of [false, true]) {
          for (const shiny of [false, true]) {
            for (const variant of [0, 1, 2]) {
              expect(form.getIconId(female, formIndex, shiny, variant)).toBe(
                source.getIconId(female, 0, shiny, variant),
              );
              expect(form.getIconAtlasKey(formIndex, shiny, variant)).toBe(source.getIconAtlasKey(0, shiny, variant));
              for (const back of [false, true]) {
                const path = form.getSpriteAtlasPath(female, formIndex, shiny, variant, back);
                if (formIndex === 1 && !shiny) {
                  expect(path).toBe(`${back ? "back/" : ""}${id}-gigantamax`);
                  expect(form.getSpriteId(female, formIndex, shiny, variant, back)).toBe(
                    `${back ? "back__" : ""}${id}-gigantamax`,
                  );
                  expect(getPartnerSphealAtlas(path)).toBeDefined();
                } else {
                  expect(path).toBe(source.getSpriteAtlasPath(female, 0, shiny, variant, back));
                }
              }
            }
          }
        }
      }
    }
  });

  it("can roll Spheal's rare and epic shiny variants in both forms", async () => {
    await game.classicMode.startBattle(id);
    const pokemon = game.field.getPlayerPokemon();
    pokemon.shiny = true;
    const previous = variantData[SpeciesId.SPHEAL];
    variantData[SpeciesId.SPHEAL] = [1, 1, 1];
    const random = vi.spyOn(Utils, "randSeedInt");
    try {
      expect(pokemon.species.hasVariants()).toBe(true);
      expect(pokemon.species.getFullUnlocksData() & DexAttr.VARIANT_2).not.toBe(0n);
      expect(pokemon.species.getFullUnlocksData() & DexAttr.VARIANT_3).not.toBe(0n);
      for (const formIndex of [0, 1]) {
        pokemon.formIndex = formIndex;
        random.mockReturnValue(2);
        expect(pokemon["generateShinyVariant"]()).toBe(1);
        random.mockReturnValue(0);
        expect(pokemon["generateShinyVariant"]()).toBe(2);
      }
    } finally {
      random.mockRestore();
      if (previous === undefined) {
        delete variantData[SpeciesId.SPHEAL];
      } else {
        variantData[SpeciesId.SPHEAL] = previous;
      }
    }
  });
});
