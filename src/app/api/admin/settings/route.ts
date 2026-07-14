import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

export async function PATCH(req: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });

  const data: Record<string, unknown> = {};
  for (const key of ["storeName", "openTime", "closeTime", "whatsapp", "address", "mapsLink"] as const) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  if (body.isOpenOverride !== undefined) data.isOpenOverride = Boolean(body.isOpenOverride);
  if (body.taxPercent !== undefined) data.taxPercent = Number(body.taxPercent);

  const settings = await prisma.storeSettings.upsert({
    where: { id: "main" },
    update: data,
    create: { id: "main", ...data },
  });
  return NextResponse.json(settings);
}
