import { speciesDataRegistry } from "#app/global-species-data-registry";
import { DexAttr } from "#enums/dex-attr";
import type { SystemSaveMigrator } from "#types/save-migrators";

const eggCostReductionThresholds = {
  1: [20, 40, 80],
  2: [20, 40, 80],
  3: [20, 40, 80],
  4: [15, 30, 60],
  5: [15, 30, 60],
  6: [15, 30, 60],
  7: [10, 20, 40],
  8: [10, 20, 40],
  9: [10, 20, 40],
  10: [8, 16, 32],
} as const;

const addPityTracker = {
  name: "addPityTracker",
  version: "1.12.2.0",
  migrate: (data): void => {
    for (const speciesId of speciesDataRegistry.getAllStarters()) {
      // Older saves can predate a custom starter. GameData supplies its defaults after migration.
      const starter = data.starterData[speciesId];
      if (!starter || starter.pity != null) {
        continue;
      }
      starter.pity = [0, 0];
      const caughtAttr = data.dexData[speciesId]?.caughtAttr ?? 0n;
      const missingVariants = [DexAttr.VARIANT_2, DexAttr.VARIANT_3].filter(v => !(caughtAttr & v));
      if (missingVariants.length === 0) {
        continue;
      }
      // compensate for removing existing egg cost reductions
      const startercost = speciesDataRegistry.getStarterEconomyCost(speciesId);
      const hatchedEggs = data.dexData[speciesId]?.hatchedCount ?? 0;
      const thresholds = eggCostReductionThresholds[startercost] ?? [];
      let thresholdReached = 0;
      for (const threshold of thresholds) {
        if (hatchedEggs >= threshold) {
          thresholdReached++;
        }
      }
      starter.pity[1] = 3 * thresholdReached;
    }
  },
} as const satisfies SystemSaveMigrator;

export const systemMigrators = [addPityTracker] as const satisfies readonly SystemSaveMigrator[];
