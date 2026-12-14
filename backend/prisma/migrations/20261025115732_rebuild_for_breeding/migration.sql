/*
  Warnings:

  - You are about to drop the column `isForSale` on the `Pig` table. All the data in the column will be lost.
  - You are about to drop the column `price` on the `Pig` table. All the data in the column will be lost.
  - Added the required column `origin` to the `Pig` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "Litter" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "birthDate" DATETIME NOT NULL,
    "litterSize" INTEGER NOT NULL,
    "motherBreed" TEXT NOT NULL,
    "fatherBreed" TEXT NOT NULL,
    "imageUrl" TEXT,
    "motherPigId" TEXT NOT NULL,
    CONSTRAINT "Litter_motherPigId_fkey" FOREIGN KEY ("motherPigId") REFERENCES "Pig" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WeightLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "weightKg" REAL NOT NULL,
    "feedRation" TEXT,
    "pigId" TEXT NOT NULL,
    CONSTRAINT "WeightLog_pigId_fkey" FOREIGN KEY ("pigId") REFERENCES "Pig" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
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
    "purchaseAge" INTEGER,
    "isServed" BOOLEAN NOT NULL DEFAULT false,
    "originFarm" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Pig" ("birthDate", "breed", "createdAt", "gender", "id", "status", "tagNumber") SELECT "birthDate", "breed", "createdAt", "gender", "id", "status", "tagNumber" FROM "Pig";
DROP TABLE "Pig";
ALTER TABLE "new_Pig" RENAME TO "Pig";
CREATE UNIQUE INDEX "Pig_tagNumber_key" ON "Pig"("tagNumber");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
