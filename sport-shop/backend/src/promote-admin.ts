
import { prisma } from "./config/prisma";
import { Role } from "./generated/client";

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();

  if (!email) {
    throw new Error(
      "ایمیل حساب را به‌عنوان آرگومان وارد کن.",
    );
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true },
  });

  if (!user) {
    throw new Error(
      "کاربری با این ایمیل در دیتابیس پیدا نشد.",
    );
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { role: Role.ADMIN },
    select: { email: true, role: true },
  });

  console.log("نقش حساب با موفقیت تغییر کرد:", updatedUser);
}

main()
  .catch((error) => {
    console.error("خطا:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
