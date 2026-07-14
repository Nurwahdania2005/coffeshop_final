import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: { code: string } }) {
  const order = await prisma.order.findUnique({
    where: { orderCode: params.code.toUpperCase() },
    include: { items: true },
  });
  if (!order) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json(order);
}
