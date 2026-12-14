-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Pig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tagNumber" TEXT NOT NULL,
    "origin" TEXT NOT NULL,
    "breed" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "birthDate" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "imageUrl" TEXT,
    "purchaseMonths" INTEGER,
    "isServed" BOOLEAN NOT NULL DEFAULT false,
    "breedingStatus" TEXT NOT NULL DEFAULT 'Guilt',
    "breedingDate" DATETIME,
    "originFarm" TEXT,
    "litterId" TEXT,
    "penLocation" TEXT,
    "isForSale" BOOLEAN NOT NULL DEFAULT false,
    "price" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Pig_litterId_fkey" FOREIGN KEY ("litterId") REFERENCES "Litter" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Pig" ("birthDate", "breed", "breedingDate", "createdAt", "gender", "id", "imageUrl", "isForSale", "isServed", "litterId", "origin", "originFarm", "penLocation", "price", "purchaseMonths", "status", "tagNumber") SELECT "birthDate", "breed", "breedingDate", "createdAt", "gender", "id", "imageUrl", "isForSale", "isServed", "litterId", "origin", "originFarm", "penLocation", "price", "purchaseMonths", "status", "tagNumber" FROM "Pig";
DROP TABLE "Pig";
ALTER TABLE "new_Pig" RENAME TO "Pig";
CREATE UNIQUE INDEX "Pig_tagNumber_key" ON "Pig"("tagNumber");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
