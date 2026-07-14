import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateOrderCode } from "@/lib/format";

const itemSchema = z.object({
  menuItemId: z.string(),
  qty: z.number().int().min(1).max(50),
  selectedVariants: z.array(
    z.object({ group: z.string(), option: z.string(), priceDelta: z.number() })
  ),
  selectedAddOns: z.array(z.object({ name: z.string(), price: z.number() })),
  note: z.string().max(300).optional().default(""),
});

const orderSchema = z.object({
  customerName: z.string().min(1, "Nama pelanggan wajib diisi").max(120),
  phone: z.string().max(30).optional().default(""),
  pickupMethod: z.enum(["ambil", "diantar"]).default("ambil"),
  address: z.string().max(300).optional().default(""),
  paymentMethod: z.enum(["cod", "transfer", "qris"]).default("cod"),
  notes: z.string().max(300).optional().default(""),
  items: z.array(itemSchema).min(1, "Keranjang tidak boleh kosong"),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data pesanan tidak valid" },
      { status: 400 }
    );
  }
  const data = parsed.data;

  // Ambil harga asli dari DB (jangan pernah percaya harga dari client).
  const menuIds = [...new Set(data.items.map((i) => i.menuItemId))];
  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: menuIds } },
    include: { variantGroups: { include: { options: true } } },
  });
  const settings = await prisma.storeSettings.findUnique({ where: { id: "main" } });
  const taxPercent = settings?.taxPercent ?? 10;

  const validatedAddOns = await prisma.addOn.findMany();
  const addOnPriceMap = new Map<string, number>(validatedAddOns.map((a) => [a.name, a.price]));

  let subtotal = 0;
  const preparedItems = [];

  for (const item of data.items) {
    const menuItem = menuItems.find((m) => m.id === item.menuItemId);
    if (!menuItem || !menuItem.isAvailable) {
      return NextResponse.json(
        { error: `Menu tidak tersedia: ${item.menuItemId}` },
        { status: 400 }
      );
    }

    let unitPrice = menuItem.basePrice;

    // Validasi & hitung ulang harga varian dari data asli di DB.
    for (const sv of item.selectedVariants) {
      const group = menuItem.variantGroups.find((g) => g.name === sv.group);
      const option = group?.options.find((o) => o.name === sv.option);
      if (option) unitPrice += option.priceDelta;
    }

    // Validasi & hitung ulang harga add-on dari data asli di DB.
    let addOnsTotal = 0;
    for (const ao of item.selectedAddOns) {
      const realPrice = addOnPriceMap.get(ao.name);
      if (realPrice !== undefined) addOnsTotal += realPrice;
    }

    const itemSubtotal = (unitPrice + addOnsTotal) * item.qty;
    subtotal += itemSubtotal;

    preparedItems.push({
      menuItemId: menuItem.id,
      menuName: menuItem.name,
      qty: item.qty,
      selectedVariants: item.selectedVariants,
      selectedAddOns: item.selectedAddOns,
      note: item.note || "",
      itemSubtotal,
    });
  }

  const tax = Math.round((subtotal * taxPercent) / 100);
  const total = subtotal + tax;

  const order = await prisma.order.create({
    data: {
      orderCode: generateOrderCode(),
      customerName: data.customerName,
      phone: data.phone,
      pickupMethod: data.pickupMethod,
      address: data.address,
      paymentMethod: data.paymentMethod,
      notes: data.notes,
      subtotal,
      tax,
      total,
      items: { create: preparedItems },
    },
    include: { items: true },
  });

  return NextResponse.json(order, { status: 201 });
}
