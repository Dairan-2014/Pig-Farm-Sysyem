/*
  Warnings:

  - You are about to drop the column `purchaseAge` on the `Pig` table. All the data in the column will be lost.

*/
-- CreateTable
CREATE TABLE "Transaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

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
    "originFarm" TEXT,
    "litterId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Pig_litterId_fkey" FOREIGN KEY ("litterId") REFERENCES "Litter" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Pig" ("birthDate", "breed", "createdAt", "gender", "id", "imageUrl", "isServed", "litterId", "origin", "originFarm", "status", "tagNumber") SELECT "birthDate", "breed", "createdAt", "gender", "id", "imageUrl", "isServed", "litterId", "origin", "originFarm", "status", "tagNumber" FROM "Pig";
DROP TABLE "Pig";
ALTER TABLE "new_Pig" RENAME TO "Pig";
CREATE UNIQUE INDEX "Pig_tagNumber_key" ON "Pig"("tagNumber");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
