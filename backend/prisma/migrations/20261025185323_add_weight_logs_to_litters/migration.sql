-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_WeightLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "weightKg" REAL NOT NULL,
    "feedRation" TEXT,
    "pigId" TEXT,
    "litterId" TEXT,
    CONSTRAINT "WeightLog_pigId_fkey" FOREIGN KEY ("pigId") REFERENCES "Pig" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "WeightLog_litterId_fkey" FOREIGN KEY ("litterId") REFERENCES "Litter" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_WeightLog" ("date", "feedRation", "id", "pigId", "weightKg") SELECT "date", "feedRation", "id", "pigId", "weightKg" FROM "WeightLog";
DROP TABLE "WeightLog";
ALTER TABLE "new_WeightLog" RENAME TO "WeightLog";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
