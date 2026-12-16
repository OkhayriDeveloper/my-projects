/*
  Warnings:

  - You are about to drop the column `heroImage` on the `SiteProfile` table. All the data in the column will be lost.
  - You are about to drop the column `profileImage` on the `SiteProfile` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_SiteProfile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "nameFa" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "titleFa" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "bioFa" TEXT NOT NULL,
    "bioEn" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "location" TEXT,
    "github" TEXT,
    "linkedin" TEXT,
    "instagram" TEXT,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_SiteProfile" ("bioEn", "bioFa", "email", "github", "id", "instagram", "linkedin", "location", "nameEn", "nameFa", "phone", "titleEn", "titleFa", "updatedAt") SELECT "bioEn", "bioFa", "email", "github", "id", "instagram", "linkedin", "location", "nameEn", "nameFa", "phone", "titleEn", "titleFa", "updatedAt" FROM "SiteProfile";
DROP TABLE "SiteProfile";
ALTER TABLE "new_SiteProfile" RENAME TO "SiteProfile";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
