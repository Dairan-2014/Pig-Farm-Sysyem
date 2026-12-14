-- CreateTable
CREATE TABLE "HiddenIngredient" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "HiddenIngredient_name_key" ON "HiddenIngredient"("name");
