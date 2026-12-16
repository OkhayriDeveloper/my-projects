
import { PrismaClient } from "./src/generated/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import "dotenv/config";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const brands = await prisma.brand.findMany({
    select: { id: true, name: true, slug: true },
  });

  const categories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true },
  });

  console.log("\n--- BRANDS ---");
  console.table(brands);

  console.log("\n--- CATEGORIES ---");
  console.table(categories);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
