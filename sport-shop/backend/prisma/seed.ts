import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import {
  PrismaClient,
  DiscountType,
  Role,
} from "../src/generated/client";
import bcrypt from "bcrypt";
import "dotenv/config";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

type Color = [name: string, hex: string];

interface SeedProduct {
  name: string;
  slug: string;
  brand: string;
  cat: string;
  price: number;
  disc?: number;
  short: string;
  desc: string;
  weight: number;
  specs: Record<string, string>;
  colors?: Color[];
  sizes?: string[];
  isNew?: boolean;
  best?: boolean;
  rating: number;
  sold: number;
}

/* --------------------------------
   Helpers
-------------------------------- */

function img(slug: string, index = 0) {
  return `https://picsum.photos/seed/sport-${slug}-${index}/800/800`;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\u0600-\u06ff]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* --------------------------------
   Categories
-------------------------------- */

const categoryData = [
  {
    name: "فوتبال",
    slug: "football",
    children: [
      { name: "توپ فوتبال", slug: "football-balls" },
      { name: "لباس فوتبال", slug: "football-clothes" },
      { name: "کفش فوتبال", slug: "football-shoes" },
      { name: "دروازه و تجهیزات", slug: "football-equipment" },
    ],
  },
  {
    name: "بدنسازی",
    slug: "bodybuilding",
    children: [
      { name: "دمبل", slug: "dumbbells" },
      { name: "وزنه و صفحه", slug: "weights" },
      { name: "کش ورزشی", slug: "resistance-bands" },
      { name: "تجهیزات بدنسازی", slug: "gym-equipment" },
    ],
  },
  {
    name: "دویدن",
    slug: "running",
    children: [
      { name: "کفش دویدن", slug: "running-shoes" },
      { name: "لباس دویدن", slug: "running-clothes" },
      { name: "لوازم دویدن", slug: "running-equipment" },
    ],
  },
  {
    name: "بسکتبال",
    slug: "basketball",
    children: [
      { name: "توپ بسکتبال", slug: "basketball-balls" },
      { name: "کفش بسکتبال", slug: "basketball-shoes" },
      { name: "لباس بسکتبال", slug: "basketball-clothes" },
    ],
  },
  {
    name: "والیبال",
    slug: "volleyball",
    children: [
      { name: "توپ والیبال", slug: "volleyball-balls" },
      { name: "کفش والیبال", slug: "volleyball-shoes" },
      { name: "لباس والیبال", slug: "volleyball-clothes" },
    ],
  },
  {
    name: "تنیس",
    slug: "tennis",
    children: [
      { name: "راکت تنیس", slug: "tennis-rackets" },
      { name: "توپ تنیس", slug: "tennis-balls" },
      { name: "کیف تنیس", slug: "tennis-bags" },
    ],
  },
  {
    name: "اکسسوری ورزشی",
    slug: "sports-accessories",
    children: [
      { name: "قمقمه", slug: "water-bottles" },
      { name: "ساک ورزشی", slug: "sports-bags" },
      { name: "مچ‌بند و زانوبند", slug: "supports" },
    ],
  },
];

/* --------------------------------
   Products
-------------------------------- */

const products: SeedProduct[] = [
  {
    name: "توپ فوتبال حرفه‌ای آدیداس",
    slug: "adidas-professional-football",
    brand: "Adidas",
    cat: "football-balls",
    price: 2850000,
    disc: 12,
    short: "توپ فوتبال حرفه‌ای مناسب مسابقات و تمرین",
    desc:
      "توپ فوتبال حرفه‌ای آدیداس با ساختار مقاوم، کنترل مناسب و طراحی استاندارد برای تمرین و مسابقات.",
    weight: 450,
    specs: {
      جنس: "PU",
      سایز: "5",
      کاربرد: "مسابقات و تمرین",
      برند: "Adidas",
    },
    colors: [
      ["سفید", "#ffffff"],
      ["مشکی", "#111111"],
    ],
    sizes: ["5"],
    isNew: true,
    best: true,
    rating: 4.8,
    sold: 320,
  },

  {
    name: "کفش فوتبال نایک Mercurial",
    slug: "nike-mercurial-football-shoes",
    brand: "Nike",
    cat: "football-shoes",
    price: 6850000,
    disc: 15,
    short: "کفش فوتبال حرفه‌ای نایک",
    desc:
      "کفش فوتبال نایک با طراحی سبک و مناسب برای بازیکنان حرفه‌ای و نیمه‌حرفه‌ای.",
    weight: 650,
    specs: {
      جنس: "Synthetic",
      زیره: "FG",
      کاربرد: "فوتبال",
      برند: "Nike",
    },
    colors: [
      ["مشکی", "#111111"],
      ["قرمز", "#d00000"],
    ],
    sizes: ["40", "41", "42", "43", "44"],
    best: true,
    rating: 4.7,
    sold: 280,
  },

  {
    name: "ست لباس فوتبال حرفه‌ای",
    slug: "professional-football-kit",
    brand: "Puma",
    cat: "football-clothes",
    price: 2450000,
    disc: 10,
    short: "ست کامل پیراهن و شورت فوتبال",
    desc:
      "ست لباس فوتبال سبک و راحت با قابلیت استفاده در تمرین و مسابقات.",
    weight: 500,
    specs: {
      جنس: "Polyester",
      نوع: "ست کامل",
      کاربرد: "فوتبال",
    },
    colors: [
      ["آبی", "#1565c0"],
      ["قرمز", "#d32f2f"],
      ["مشکی", "#111111"],
    ],
    sizes: ["M", "L", "XL", "XXL"],
    isNew: true,
    rating: 4.5,
    sold: 145,
  },

  {
    name: "دمبل شش ضلعی 10 کیلویی",
    slug: "hex-dumbbell-10kg",
    brand: "Sport Shop",
    cat: "dumbbells",
    price: 1850000,
    disc: 8,
    short: "دمبل شش ضلعی مناسب تمرینات قدرتی",
    desc:
      "دمبل روکش‌دار شش ضلعی مناسب تمرین در منزل و باشگاه.",
    weight: 10000,
    specs: {
      وزن: "10 کیلوگرم",
      جنس: "چدن با روکش",
      کاربرد: "بدنسازی",
    },
    colors: [
      ["مشکی", "#111111"],
    ],
    sizes: ["10kg"],
    best: true,
    rating: 4.6,
    sold: 210,
  },

  {
    name: "دمبل شش ضلعی 5 کیلویی",
    slug: "hex-dumbbell-5kg",
    brand: "Sport Shop",
    cat: "dumbbells",
    price: 980000,
    disc: 5,
    short: "دمبل 5 کیلویی برای تمرینات خانگی",
    desc:
      "دمبل مقاوم و خوش‌دست برای تمرینات عضلات بالاتنه.",
    weight: 5000,
    specs: {
      وزن: "5 کیلوگرم",
      جنس: "چدن",
      کاربرد: "بدنسازی",
    },
    colors: [
      ["مشکی", "#111111"],
    ],
    sizes: ["5kg"],
    rating: 4.4,
    sold: 170,
  },

  {
    name: "کش بدنسازی Power Band",
    slug: "power-band-resistance",
    brand: "Reebok",
    cat: "resistance-bands",
    price: 790000,
    disc: 10,
    short: "کش مقاومتی حرفه‌ای برای تمرینات بدنسازی",
    desc:
      "کش مقاومتی مناسب تمرینات قدرتی، کششی و گرم‌کردن.",
    weight: 300,
    specs: {
      مقاومت: "Heavy",
      جنس: "Latex",
      کاربرد: "بدنسازی",
    },
    colors: [
      ["قرمز", "#d32f2f"],
      ["مشکی", "#111111"],
    ],
    sizes: ["Heavy"],
    isNew: true,
    rating: 4.5,
    sold: 95,
  },

  {
    name: "کفش دویدن نایک Air Zoom",
    slug: "nike-air-zoom-running",
    brand: "Nike",
    cat: "running-shoes",
    price: 7200000,
    disc: 18,
    short: "کفش حرفه‌ای دویدن با کفی نرم",
    desc:
      "کفش مناسب دویدن روزانه و تمرینات هوازی با طراحی سبک.",
    weight: 620,
    specs: {
      جنس: "Mesh",
      کاربرد: "Running",
      کفی: "Air Zoom",
      برند: "Nike",
    },
    colors: [
      ["مشکی", "#111111"],
      ["سفید", "#ffffff"],
    ],
    sizes: ["40", "41", "42", "43", "44"],
    isNew: true,
    best: true,
    rating: 4.9,
    sold: 410,
  },

  {
    name: "کفش دویدن آدیداس Ultraboost",
    slug: "adidas-ultraboost-running",
    brand: "Adidas",
    cat: "running-shoes",
    price: 8100000,
    disc: 14,
    short: "کفش دویدن حرفه‌ای آدیداس",
    desc:
      "کفش حرفه‌ای دویدن با فناوری جذب ضربه و راحتی بالا.",
    weight: 600,
    specs: {
      جنس: "Mesh",
      فناوری: "Boost",
      کاربرد: "Running",
      برند: "Adidas",
    },
    colors: [
      ["مشکی", "#111111"],
      ["آبی", "#1565c0"],
    ],
    sizes: ["40", "41", "42", "43", "44"],
    best: true,
    rating: 4.8,
    sold: 350,
  },

  {
    name: "توپ بسکتبال Spalding",
    slug: "spalding-basketball",
    brand: "Spalding",
    cat: "basketball-balls",
    price: 2250000,
    disc: 9,
    short: "توپ بسکتبال استاندارد سایز 7",
    desc:
      "توپ بسکتبال مقاوم مناسب سالن و تمرینات حرفه‌ای.",
    weight: 620,
    specs: {
      سایز: "7",
      جنس: "Composite Leather",
      کاربرد: "بسکتبال",
    },
    colors: [
      ["نارنجی", "#f57c00"],
    ],
    sizes: ["7"],
    best: true,
    rating: 4.6,
    sold: 190,
  },

  {
    name: "کفش بسکتبال نایک",
    slug: "nike-basketball-shoes",
    brand: "Nike",
    cat: "basketball-shoes",
    price: 7600000,
    disc: 13,
    short: "کفش بسکتبال حرفه‌ای",
    desc:
      "کفش بسکتبال با پشتیبانی مناسب مچ پا و زیره مقاوم.",
    weight: 700,
    specs: {
      جنس: "Mesh",
      کاربرد: "بسکتبال",
      زیره: "Rubber",
    },
    colors: [
      ["مشکی", "#111111"],
      ["سفید", "#ffffff"],
    ],
    sizes: ["40", "41", "42", "43", "44", "45"],
    isNew: true,
    rating: 4.7,
    sold: 155,
  },

  {
    name: "توپ والیبال Mikasa",
    slug: "mikasa-volleyball",
    brand: "Mikasa",
    cat: "volleyball-balls",
    price: 1950000,
    disc: 7,
    short: "توپ والیبال حرفه‌ای میکاسا",
    desc:
      "توپ والیبال استاندارد مناسب تمرین و مسابقات.",
    weight: 280,
    specs: {
      سایز: "5",
      جنس: "Synthetic Leather",
      کاربرد: "والیبال",
    },
    colors: [
      ["سفید", "#ffffff"],
      ["آبی", "#1565c0"],
      ["زرد", "#fbc02d"],
    ],
    sizes: ["5"],
    best: true,
    rating: 4.8,
    sold: 220,
  },

  {
    name: "کفش والیبال حرفه‌ای",
    slug: "professional-volleyball-shoes",
    brand: "Asics",
    cat: "volleyball-shoes",
    price: 5900000,
    disc: 11,
    short: "کفش مناسب والیبال و سالن",
    desc:
      "کفش سبک با چسبندگی مناسب برای حرکات سریع در سالن.",
    weight: 650,
    specs: {
      جنس: "Mesh",
      کاربرد: "والیبال",
      زیره: "Indoor Rubber",
    },
    colors: [
      ["سفید", "#ffffff"],
      ["آبی", "#1565c0"],
    ],
    sizes: ["40", "41", "42", "43", "44"],
    rating: 4.6,
    sold: 120,
  },

  {
    name: "راکت تنیس Wilson",
    slug: "wilson-tennis-racket",
    brand: "Wilson",
    cat: "tennis-rackets",
    price: 5600000,
    disc: 10,
    short: "راکت تنیس حرفه‌ای ویلسون",
    desc:
      "راکت سبک و مقاوم برای بازیکنان نیمه‌حرفه‌ای و حرفه‌ای.",
    weight: 300,
    specs: {
      وزن: "300g",
      جنس: "Graphite",
      کاربرد: "تنیس",
    },
    colors: [
      ["مشکی", "#111111"],
      ["قرمز", "#d32f2f"],
    ],
    sizes: ["300g"],
    best: true,
    rating: 4.7,
    sold: 80,
  },

  {
    name: "توپ تنیس Wilson سه عددی",
    slug: "wilson-tennis-balls-3",
    brand: "Wilson",
    cat: "tennis-balls",
    price: 650000,
    disc: 5,
    short: "مجموعه سه عددی توپ تنیس",
    desc:
      "توپ‌های استاندارد مناسب تمرین و مسابقات تنیس.",
    weight: 200,
    specs: {
      تعداد: "3 عدد",
      کاربرد: "تنیس",
      برند: "Wilson",
    },
    colors: [
      ["زرد", "#fbc02d"],
    ],
    sizes: ["3 Pack"],
    rating: 4.5,
    sold: 140,
  },

  {
    name: "قمقمه ورزشی 750 میلی‌لیتر",
    slug: "sports-water-bottle-750",
    brand: "Nike",
    cat: "water-bottles",
    price: 690000,
    disc: 12,
    short: "قمقمه ورزشی مقاوم و سبک",
    desc:
      "قمقمه مناسب باشگاه، دویدن و فعالیت‌های ورزشی روزانه.",
    weight: 180,
    specs: {
      ظرفیت: "750ml",
      جنس: "BPA Free",
      کاربرد: "ورزش",
    },
    colors: [
      ["مشکی", "#111111"],
      ["آبی", "#1565c0"],
      ["قرمز", "#d32f2f"],
    ],
    sizes: ["750ml"],
    isNew: true,
    rating: 4.6,
    sold: 260,
  },

  {
    name: "ساک ورزشی بزرگ",
    slug: "large-sports-bag",
    brand: "Adidas",
    cat: "sports-bags",
    price: 1750000,
    disc: 10,
    short: "ساک ورزشی جادار برای باشگاه",
    desc:
      "ساک ورزشی مقاوم با فضای مناسب برای لباس و تجهیزات.",
    weight: 900,
    specs: {
      جنس: "Polyester",
      ظرفیت: "35L",
      کاربرد: "باشگاه",
    },
    colors: [
      ["مشکی", "#111111"],
      ["آبی", "#1565c0"],
    ],
    sizes: ["35L"],
    best: true,
    rating: 4.5,
    sold: 180,
  },

  {
    name: "زانوبند ورزشی حرفه‌ای",
    slug: "professional-knee-support",
    brand: "Reebok",
    cat: "supports",
    price: 980000,
    disc: 8,
    short: "زانوبند کشی مناسب تمرین و ورزش",
    desc:
      "زانوبند ورزشی برای پشتیبانی و ثبات بهتر هنگام تمرین.",
    weight: 250,
    specs: {
      جنس: "Neoprene",
      کاربرد: "ورزش",
      نوع: "Compression",
    },
    colors: [
      ["مشکی", "#111111"],
    ],
    sizes: ["M", "L", "XL"],
    rating: 4.4,
    sold: 135,
  },

  {
    name: "مچ‌بند بدنسازی حرفه‌ای",
    slug: "professional-wrist-wrap",
    brand: "Sport Shop",
    cat: "supports",
    price: 520000,
    disc: 5,
    short: "مچ‌بند مقاوم برای تمرینات بدنسازی",
    desc:
      "مچ‌بند مناسب تمرینات قدرتی و بدنسازی.",
    weight: 120,
    specs: {
      جنس: "Cotton",
      کاربرد: "بدنسازی",
      نوع: "Wrist Support",
    },
    colors: [
      ["مشکی", "#111111"],
      ["قرمز", "#d32f2f"],
    ],
    sizes: ["Free Size"],
    isNew: true,
    rating: 4.3,
    sold: 90,
  },

  {
    name: "تی‌شرت ورزشی مردانه",
    slug: "mens-sports-tshirt",
    brand: "Puma",
    cat: "football-clothes",
    price: 1250000,
    disc: 15,
    short: "تی‌شرت سبک مناسب ورزش",
    desc:
      "تی‌شرت ورزشی با پارچه تنفس‌پذیر و مناسب تمرین.",
    weight: 220,
    specs: {
      جنس: "Polyester",
      کاربرد: "ورزش",
      نوع: "T-Shirt",
    },
    colors: [
      ["مشکی", "#111111"],
      ["سفید", "#ffffff"],
      ["آبی", "#1565c0"],
    ],
    sizes: ["M", "L", "XL", "XXL"],
    isNew: true,
    rating: 4.5,
    sold: 240,
  },

  {
    name: "شلوار ورزشی مردانه",
    slug: "mens-sports-pants",
    brand: "Puma",
    cat: "football-clothes",
    price: 1650000,
    disc: 10,
    short: "شلوار ورزشی سبک و راحت",
    desc:
      "شلوار ورزشی مناسب باشگاه، دویدن و استفاده روزانه.",
    weight: 400,
    specs: {
      جنس: "Polyester",
      کاربرد: "ورزش",
      نوع: "Sports Pants",
    },
    colors: [
      ["مشکی", "#111111"],
      ["طوسی", "#777777"],
    ],
    sizes: ["M", "L", "XL", "XXL"],
    rating: 4.4,
    sold: 160,
  },
];

/* --------------------------------
   Main Seed
-------------------------------- */

async function main() {
  console.log("🌱 شروع Seed دیتابیس SPORT SHOP...");

  /* --------------------------------
     Users
  -------------------------------- */

  const superAdminPassword = await bcrypt.hash("Super@12345", 10);
  const adminPassword = await bcrypt.hash("Admin@12345", 10);
  const userPassword = await bcrypt.hash("User@12345", 10);

  const superAdmin = await prisma.user.upsert({
    where: {
      email: "super@sportshop.ir",
    },
    update: {},
    create: {
      email: "super@sportshop.ir",
      firstName: "مدیر",
      lastName: "ارشد",
      passwordHash: superAdminPassword,
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
  });

  const admin = await prisma.user.upsert({
    where: {
      email: "admin@sportshop.ir",
    },
    update: {},
    create: {
      email: "admin@sportshop.ir",
      firstName: "مدیر",
      lastName: "فروشگاه",
      passwordHash: adminPassword,
      role: Role.ADMIN,
      isActive: true,
    },
  });

  const user = await prisma.user.upsert({
    where: {
      email: "user@sportshop.ir",
    },
    update: {},
    create: {
      email: "user@sportshop.ir",
      firstName: "کاربر",
      lastName: "آزمایشی",
      passwordHash: userPassword,
      role: Role.USER,
      isActive: true,
    },
  });

  console.log("👤 کاربران ایجاد شدند:");
  console.log(`   SUPER_ADMIN: ${superAdmin.email}`);
  console.log(`   ADMIN: ${admin.email}`);
  console.log(`   USER: ${user.email}`);

  /* --------------------------------
     Address
  -------------------------------- */

  await prisma.address.deleteMany({
    where: {
      userId: user.id,
    },
  });

  await prisma.address.create({
    data: {
      userId: user.id,
      title: "آدرس منزل",
      receiverName: "کاربر آزمایشی",
      phone: "09120000000",
      province: "تهران",
      city: "تهران",
      postalCode: "1234567890",
      addressLine: "تهران، خیابان ولیعصر، کوچه نمونه، پلاک 10",
      isDefault: true,
    },
  });

  /* --------------------------------
     Categories
  -------------------------------- */

  const categoryMap = new Map<string, string>();

  for (const parent of categoryData) {
    const parentCategory = await prisma.category.upsert({
      where: {
        slug: parent.slug,
      },
      update: {
        name: parent.name,
      },
      create: {
        name: parent.name,
        slug: parent.slug,
      },
    });

    categoryMap.set(parent.slug, parentCategory.id);

    for (const child of parent.children) {
      const childCategory = await prisma.category.upsert({
        where: {
          slug: child.slug,
        },
        update: {
          name: child.name,
          parentId: parentCategory.id,
        },
        create: {
          name: child.name,
          slug: child.slug,
          parentId: parentCategory.id,
        },
      });

      categoryMap.set(child.slug, childCategory.id);
    }
  }

  console.log(`📂 تعداد دسته‌بندی‌ها: ${categoryMap.size}`);

  /* --------------------------------
     Brands
  -------------------------------- */

  const brandNames = [
    ...new Set(products.map((product) => product.brand)),
  ];

  const brandMap = new Map<string, string>();

  for (const brandName of brandNames) {
    const brandSlug = slugify(brandName);

    const brand = await prisma.brand.upsert({
      where: {
        slug: brandSlug,
      },
      update: {
        name: brandName,
      },
      create: {
        name: brandName,
        slug: brandSlug,
      },
    });

    brandMap.set(brandName, brand.id);
  }

  console.log(`🏷️ تعداد برندها: ${brandMap.size}`);

  /* --------------------------------
     Products
  -------------------------------- */

  let productIndex = 0;

  for (const product of products) {
    productIndex++;

    const brandId = brandMap.get(product.brand);
    const categoryId = categoryMap.get(product.cat);

    if (!brandId) {
      throw new Error(`برند پیدا نشد: ${product.brand}`);
    }

    if (!categoryId) {
      throw new Error(`دسته‌بندی پیدا نشد: ${product.cat}`);
    }

    const sku = `SS-${String(productIndex).padStart(3, "0")}`;

    const colors: Color[] = product.colors ?? [["", ""]];
    const sizes = product.sizes ?? [""];

    const variants: {
      sku: string;
      color: string;
      colorHex: string | null;
      size: string;
      stock: number;
    }[] = [];

    colors.forEach(([color, hex], colorIndex) => {
      sizes.forEach((size, sizeIndex) => {
        let stock =
          ((productIndex * 7 +
            colorIndex * 5 +
            sizeIndex * 3) %
            22) +
          3;

        if (
          productIndex % 9 === 0 &&
          colorIndex === 0 &&
          sizeIndex === 0
        ) {
          stock = 2;
        }

        variants.push({
          sku: [
            sku,
            product.colors ? `C${colorIndex + 1}` : "",
            size,
          ]
            .filter(Boolean)
            .join("-"),
          color,
          colorHex: hex || null,
          size,
          stock,
        });
      });
    });

    const discountPrice = product.disc
      ? Math.round(
          (product.price * (100 - product.disc)) / 100 / 1000
        ) * 1000
      : null;

    const created = await prisma.product.upsert({
      where: {
        slug: product.slug,
      },
      update: {
        name: product.name,
        price: product.price,
        discountPercent: product.disc ?? 0,
        discountPrice,
        shortDescription: product.short,
        description: product.desc,
        weight: product.weight,
        specs: product.specs,
        brandId,
        categoryId,
        isNew: product.isNew ?? false,
        isBestSeller: product.best ?? false,
        ratingAvg: product.rating,
        ratingCount: Math.max(
          3,
          Math.round(product.sold / 5)
        ),
        soldCount: product.sold,
        isActive: true,
      },
      create: {
        name: product.name,
        slug: product.slug,
        sku,
        shortDescription: product.short,
        description: product.desc,
        price: product.price,
        discountPercent: product.disc ?? 0,
        discountPrice,
        weight: product.weight,
        specs: product.specs,
        brandId,
        categoryId,
        isNew: product.isNew ?? false,
        isBestSeller: product.best ?? false,
        ratingAvg: product.rating,
        ratingCount: Math.max(
          3,
          Math.round(product.sold / 5)
        ),
        soldCount: product.sold,
        isActive: true,

        variants: {
          create: variants,
        },

        images: {
          create: [0, 1, 2].map((index) => ({
            url: img(product.slug, index),
            alt: product.name,
            sortOrder: index,
            isMain: index === 0,
          })),
        },
      },
    });

    /*
      اگر محصول از قبل وجود داشته باشد،
      تصاویر و واریانت‌های آن را نیز هماهنگ می‌کنیم.
    */

    if (created) {
      await prisma.productVariant.deleteMany({
        where: {
          productId: created.id,
        },
      });

      await prisma.productImage.deleteMany({
        where: {
          productId: created.id,
        },
      });

      await prisma.productVariant.createMany({
        data: variants.map((variant) => ({
          productId: created.id,
          sku: variant.sku,
          color: variant.color,
          colorHex: variant.colorHex,
          size: variant.size,
          stock: variant.stock,
        })),
      });

      await prisma.productImage.createMany({
        data: [0, 1, 2].map((index) => ({
          productId: created.id,
          url: img(product.slug, index),
          alt: product.name,
          sortOrder: index,
          isMain: index === 0,
        })),
      });
    }

    console.log(
      `   ✅ ${productIndex}. ${product.name}`
    );
  }

  /* --------------------------------
     Coupons
  -------------------------------- */

  await prisma.coupon.upsert({
    where: {
      code: "WELCOME10",
    },
    update: {},
    create: {
      code: "WELCOME10",
      type: DiscountType.PERCENT,
      value: 10,
      minOrder: 500000,
      maxDiscount: 300000,
      usageLimit: 1000,
      startsAt: new Date(),
      expiresAt: new Date(
        Date.now() + 1000 * 60 * 60 * 24 * 365
      ),
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: {
      code: "SPORT500",
    },
    update: {},
    create: {
      code: "SPORT500",
      type: DiscountType.FIXED,
      value: 500000,
      minOrder: 4000000,
      usageLimit: 200,
      startsAt: new Date(),
      expiresAt: new Date(
        Date.now() + 1000 * 60 * 60 * 24 * 365
      ),
      isActive: true,
    },
  });

  console.log("🎟️ کدهای تخفیف ایجاد شدند.");
  console.log("");
  console.log("======================================");
  console.log("✅ Seed با موفقیت انجام شد.");
  console.log("======================================");
  console.log("");
  console.log("👑 Super Admin:");
  console.log("   Email: super@sportshop.ir");
  console.log("   Password: Super@12345");
  console.log("");
  console.log("🛠️ Admin:");
  console.log("   Email: admin@sportshop.ir");
  console.log("   Password: Admin@12345");
  console.log("");
  console.log("👤 User:");
  console.log("   Email: user@sportshop.ir");
  console.log("   Password: User@12345");
  console.log("");
  console.log(`📦 محصولات: ${products.length}`);
  console.log(`🏷️ برندها: ${brandNames.length}`);
  console.log(`📂 دسته‌بندی‌ها: ${categoryMap.size}`);
  console.log("");
}

/* --------------------------------
   Run
-------------------------------- */

main()
  .catch((error) => {
    console.error("❌ خطا در Seed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });