import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  const items = await prisma.menuItem.findMany({
    include: {
      category: true,
      variantGroups: { include: { options: { orderBy: { order: "asc" } } }, orderBy: { order: "asc" } },
    },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await req.json().catch(() => null);
  if (!body?.name || !body?.categoryId || body?.basePrice === undefined) {
    return NextResponse.json({ error: "Nama, kategori, dan harga wajib diisi" }, { status: 400 });
  }

  const item = await prisma.menuItem.create({
    data: {
      name: body.name,
      description: body.description || "",
      basePrice: Number(body.basePrice),
      image: body.image || "",
      isAvailable: body.isAvailable ?? true,
      isFeatured: body.isFeatured ?? false,
      stock: body.stock ?? 99,
      categoryId: body.categoryId,
      variantGroups: {
        create: (body.variantGroups || []).map((g: any, gi: number) => ({
          name: g.name,
          required: g.required ?? true,
          order: gi,
          options: {
            create: (g.options || []).map((o: any, oi: number) => ({
              name: o.name,
              priceDelta: Number(o.priceDelta) || 0,
              isDefault: oi === 0,
              order: oi,
            })),
          },
        })),
      },
    },
    include: { variantGroups: { include: { options: true } } },
  });

  return NextResponse.json(item, { status: 201 });
}
