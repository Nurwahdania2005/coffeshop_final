import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const [categories, addOns] = await Promise.all([
    prisma.category.findMany({
      orderBy: { order: "asc" },
      include: {
        menuItems: {
          where: { isAvailable: true },
          orderBy: { name: "asc" },
          include: {
            variantGroups: {
              orderBy: { order: "asc" },
              include: { options: { orderBy: { order: "asc" } } },
            },
          },
        },
      },
    }),
    prisma.addOn.findMany({ where: { isAvailable: true }, orderBy: { order: "asc" } }),
  ]);

  return NextResponse.json({ categories, addOns });
}
