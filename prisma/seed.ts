import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Borcelle Coffee Shop...");

  // ── Bersihkan data lama (urutan penting karena relasi) ──
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.variantOption.deleteMany();
  await prisma.variantGroup.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.category.deleteMany();
  await prisma.addOn.deleteMany();
  await prisma.admin.deleteMany();
  await prisma.storeSettings.deleteMany();

  // ── Kategori (sesuai menu.html: Kopi, Non Kopi, Makanan, Snack) ──
  const [kopi, nonKopi, makanan, snack] = await Promise.all([
    prisma.category.create({ data: { name: "Kopi", slug: "kopi", order: 1 } }),
    prisma.category.create({ data: { name: "Non Kopi", slug: "non-kopi", order: 2 } }),
    prisma.category.create({ data: { name: "Makanan", slug: "makanan", order: 3 } }),
    prisma.category.create({ data: { name: "Snack", slug: "snack", order: 4 } }),
  ]);

  // ── Menu (persis seperti data di script.js POS) ──
  await prisma.menuItem.create({
    data: {
      name: "Es Kopi Susu",
      description: "Kopi susu dengan rasa seimbang dan nikmat.",
      basePrice: 18000,
      image: "https://images.pexels.com/photos/10320332/pexels-photo-10320332.jpeg?auto=compress&cs=tinysrgb&w=500",
      isFeatured: true,
      category: { connect: { id: kopi.id } },
    },
  });

  await prisma.menuItem.create({
    data: {
      name: "Cappuccino",
      description: "Perpaduan espresso dengan susu berbusa.",
      basePrice: 22000,
      image: "https://images.pexels.com/photos/186860/pexels-photo-186860.jpeg?auto=compress&cs=tinysrgb&w=500",
      category: { connect: { id: kopi.id } },
    },
  });

  await prisma.menuItem.create({
    data: {
      name: "Es Latte",
      description: "Espresso dengan susu dingin yang lembut.",
      basePrice: 20000,
      image: "https://images.pexels.com/photos/302896/pexels-photo-302896.jpeg?auto=compress&cs=tinysrgb&w=500",
      isFeatured: true,
      category: { connect: { id: kopi.id } },
    },
  });

  await prisma.menuItem.create({
    data: {
      name: "Chocolate",
      description: "Minuman cokelat manis dan creamy.",
      basePrice: 20000,
      image: "https://images.pexels.com/photos/2074130/pexels-photo-2074130.jpeg?auto=compress&cs=tinysrgb&w=500",
      category: { connect: { id: nonKopi.id } },
    },
  });

  await prisma.menuItem.create({
    data: {
      name: "Matcha Latte",
      description: "Latte dengan matcha premium.",
      basePrice: 23000,
      image: "https://images.pexels.com/photos/5946970/pexels-photo-5946970.jpeg?auto=compress&cs=tinysrgb&w=500",
      isFeatured: true,
      category: { connect: { id: nonKopi.id } },
    },
  });

  await prisma.menuItem.create({
    data: {
      name: "Croissant",
      description: "Croissant renyah dengan mentega.",
      basePrice: 15000,
      image: "https://images.pexels.com/photos/19296861/pexels-photo-19296861.jpeg?auto=compress&cs=tinysrgb&w=500",
      category: { connect: { id: snack.id } },
    },
  });

  await prisma.menuItem.create({
    data: {
      name: "Chicken Sandwich",
      description: "Sandwich ayam dengan sayuran segar.",
      basePrice: 25000,
      image: "https://images.pexels.com/photos/1600711/pexels-photo-1600711.jpeg?auto=compress&cs=tinysrgb&w=500",
      category: { connect: { id: makanan.id } },
    },
  });

  await prisma.menuItem.create({
    data: {
      name: "French Fries",
      description: "Kentang goreng renyah dan gurih.",
      basePrice: 15000,
      image: "https://images.pexels.com/photos/1583884/pexels-photo-1583884.jpeg?auto=compress&cs=tinysrgb&w=500",
      category: { connect: { id: snack.id } },
    },
  });

  // ── Add-ons (persis seperti data di script.js POS) ──
  await prisma.addOn.createMany({
    data: [
      { name: "Extra Shot", price: 3000, order: 1 },
      { name: "Whipped Cream", price: 4000, order: 2 },
      { name: "Oat Milk", price: 5000, order: 3 },
      { name: "Extra Cheese", price: 4000, order: 4 },
      { name: "Cheese Sauce", price: 3000, order: 5 },
    ],
  });

  // ── Admin & kasir ──
  await prisma.admin.create({
    data: { username: "admin", passwordHash: await bcrypt.hash("admin123", 10), role: "owner" },
  });
  await prisma.admin.create({
    data: { username: "kasir1", passwordHash: await bcrypt.hash("kasir123", 10), role: "kasir" },
  });

  // ── Pengaturan toko ──
  await prisma.storeSettings.create({ data: { id: "main" } });

  console.log("Seed selesai.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
