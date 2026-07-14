import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;
  const addOns = await prisma.addOn.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(addOns);
}

export async function POST(req: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await req.json().catch(() => null);
  if (!body?.name || body?.price === undefined) {
    return NextResponse.json({ error: "Nama dan harga add-on wajib diisi" }, { status: 400 });
  }

  const count = await prisma.addOn.count();
  const addOn = await prisma.addOn.create({
    data: { name: body.name, price: Number(body.price), order: count + 1 },
  });
  return NextResponse.json(addOn, { status: 201 });
}
