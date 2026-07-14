import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;
  const categories = await prisma.category.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(categories);
}

export async function POST(req: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await req.json().catch(() => null);
  if (!body?.name) return NextResponse.json({ error: "Nama kategori wajib diisi" }, { status: 400 });

  const slug = body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const count = await prisma.category.count();

  const category = await prisma.category.create({
    data: { name: body.name, slug: slug || `kategori-${count + 1}`, order: count + 1 },
  });
  return NextResponse.json(category, { status: 201 });
}
