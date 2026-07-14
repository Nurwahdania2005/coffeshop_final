import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  let settings = await prisma.storeSettings.findUnique({ where: { id: "main" } });
  if (!settings) {
    settings = await prisma.storeSettings.create({ data: { id: "main" } });
  }
  return NextResponse.json(settings);
}
