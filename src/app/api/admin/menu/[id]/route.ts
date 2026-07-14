import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });

  const data: Record<string, unknown> = {};
  for (const key of ["name", "description", "image", "categoryId"] as const) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  for (const key of ["basePrice", "stock"] as const) {
    if (body[key] !== undefined) data[key] = Number(body[key]);
  }
  for (const key of ["isAvailable", "isFeatured"] as const) {
    if (body[key] !== undefined) data[key] = Boolean(body[key]);
  }

  const item = await prisma.menuItem.update({ where: { id: params.id }, data });
  return NextResponse.json(item);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const { response } = await requireAdmin();
  if (response) return response;

  await prisma.menuItem.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
