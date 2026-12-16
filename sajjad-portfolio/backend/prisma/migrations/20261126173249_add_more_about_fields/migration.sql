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
    "aboutLabelFa" TEXT NOT NULL DEFAULT 'مسیر من در دنیای فناوری',
    "aboutLabelEn" TEXT NOT NULL DEFAULT 'MY JOURNEY',
    "aboutItem1Fa" TEXT NOT NULL DEFAULT 'طراحی وب مدرن',
    "aboutItem1En" TEXT NOT NULL DEFAULT 'Modern Web Design',
    "aboutItem2Fa" TEXT NOT NULL DEFAULT 'توسعه نرم‌افزار',
    "aboutItem2En" TEXT NOT NULL DEFAULT 'Software Development',
    "aboutItem3Fa" TEXT NOT NULL DEFAULT 'یادگیری مستمر',
    "aboutItem3En" TEXT NOT NULL DEFAULT 'Continuous Learning',
    "aboutTaglineFa" TEXT NOT NULL DEFAULT 'طراحی · توسعه · خلاقیت',
    "aboutTaglineEn" TEXT NOT NULL DEFAULT 'DESIGN · DEVELOP · CREATE',
    "aboutButtonFa" TEXT NOT NULL DEFAULT 'بیشتر بخوانید',
    "aboutButtonEn" TEXT NOT NULL DEFAULT 'Read More',
    "moreAboutTitleFa" TEXT NOT NULL DEFAULT 'درباره من',
    "moreAboutTitleEn" TEXT NOT NULL DEFAULT 'About Me',
    "moreAboutIntroFa" TEXT NOT NULL DEFAULT '',
    "moreAboutIntroEn" TEXT NOT NULL DEFAULT '',
    "moreAboutContentFa" TEXT NOT NULL DEFAULT '',
    "moreAboutContentEn" TEXT NOT NULL DEFAULT '',
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_SiteProfile" ("aboutButtonEn", "aboutButtonFa", "aboutItem1En", "aboutItem1Fa", "aboutItem2En", "aboutItem2Fa", "aboutItem3En", "aboutItem3Fa", "aboutLabelEn", "aboutLabelFa", "aboutTaglineEn", "aboutTaglineFa", "bioEn", "bioFa", "email", "github", "id", "instagram", "linkedin", "location", "nameEn", "nameFa", "phone", "titleEn", "titleFa", "updatedAt") SELECT "aboutButtonEn", "aboutButtonFa", "aboutItem1En", "aboutItem1Fa", "aboutItem2En", "aboutItem2Fa", "aboutItem3En", "aboutItem3Fa", "aboutLabelEn", "aboutLabelFa", "aboutTaglineEn", "aboutTaglineFa", "bioEn", "bioFa", "email", "github", "id", "instagram", "linkedin", "location", "nameEn", "nameFa", "phone", "titleEn", "titleFa", "updatedAt" FROM "SiteProfile";
DROP TABLE "SiteProfile";
ALTER TABLE "new_SiteProfile" RENAME TO "SiteProfile";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
