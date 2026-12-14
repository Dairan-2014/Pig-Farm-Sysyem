-- CreateTable
CREATE TABLE "HealthRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" TEXT NOT NULL,
    "medication" TEXT NOT NULL,
    "dosage" TEXT NOT NULL,
    "notes" TEXT,
    "withdrawalDate" DATETIME,
    "pigId" TEXT,
    "pen" TEXT,
    CONSTRAINT "HealthRecord_pigId_fkey" FOREIGN KEY ("pigId") REFERENCES "Pig" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
