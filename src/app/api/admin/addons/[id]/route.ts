import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await req.json().catch(() => null);
  const data: Record<string, unknown> = {};
  if (body?.name !== undefined) data.name = body.name;
  if (body?.price !== undefined) data.price = Number(body.price);
  if (body?.isAvailable !== undefined) data.isAvailable = Boolean(body.isAvailable);

  const addOn = await prisma.addOn.update({ where: { id: params.id }, data });
  return NextResponse.json(addOn);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const { response } = await requireAdmin();
  if (response) return response;
  await prisma.addOn.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
