import MenuBrowser from "@/components/MenuBrowser";

export const metadata = { title: "Menu — Borcelle Coffee Shop" };

export default function MenuPage() {
  return (
    <div>
      <div className="bg-latte/40 border-b border-espresso-950/10">
        <div className="container-wrap py-12">
          <h1 className="font-display text-3xl md:text-4xl font-semibold">Menu</h1>
          <p className="text-espresso-950/60 mt-2 max-w-xl">
            Pilih menu favoritmu, lengkapi dengan add-ons kesukaan, lalu tambahkan ke keranjang.
          </p>
        </div>
      </div>
      <MenuBrowser />
    </div>
  );
}
