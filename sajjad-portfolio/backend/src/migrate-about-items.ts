import "dotenv/config";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaBetterSqlite3({
  url: connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  const profile = await prisma.siteProfile.findUnique({
    where: { id: 1 },
  });

  if (!profile) {
    console.log("SiteProfile not found.");
    return;
  }

  const existingItems = await prisma.aboutItem.count();

  if (existingItems > 0) {
    console.log("AboutItem already contains data. Migration skipped.");
    return;
  }

  const items = [
    {
      titleFa: profile.aboutItem1Fa,
      titleEn: profile.aboutItem1En,
      sortOrder: 1,
    },
    {
      titleFa: profile.aboutItem2Fa,
      titleEn: profile.aboutItem2En,
      sortOrder: 2,
    },
    {
      titleFa: profile.aboutItem3Fa,
      titleEn: profile.aboutItem3En,
      sortOrder: 3,
    },
  ];

  await prisma.aboutItem.createMany({
    data: items,
  });

  console.log("Successfully migrated 3 About items.");
}

main()
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });