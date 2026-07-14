export function formatRupiah(value: number): string {
  return "Rp " + Math.round(value).toLocaleString("id-ID");
}

export function generateOrderCode(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `BCS-${y}${m}${d}-${rand}`;
}

export const STATUS_LABEL: Record<string, string> = {
  diproses: "Diproses",
  siap: "Siap Diambil",
  selesai: "Selesai",
  batal: "Dibatalkan",
};
