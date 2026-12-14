-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Litter" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "birthDate" DATETIME NOT NULL,
    "litterSize" INTEGER NOT NULL,
    "preweaningDeaths" INTEGER NOT NULL DEFAULT 0,
    "motherBreed" TEXT NOT NULL,
    "fatherBreed" TEXT NOT NULL,
    "imageUrl" TEXT,
    "motherPigId" TEXT NOT NULL,
    CONSTRAINT "Litter_motherPigId_fkey" FOREIGN KEY ("motherPigId") REFERENCES "Pig" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Litter" ("birthDate", "fatherBreed", "id", "imageUrl", "litterSize", "motherBreed", "motherPigId") SELECT "birthDate", "fatherBreed", "id", "imageUrl", "litterSize", "motherBreed", "motherPigId" FROM "Litter";
DROP TABLE "Litter";
ALTER TABLE "new_Litter" RENAME TO "Litter";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
