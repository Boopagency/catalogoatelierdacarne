import { Montserrat, Poppins } from "next/font/google";
import { SimpleCatalog, type Page } from "@/components/store/simple-catalog";
import { effectivePrice } from "@/lib/format";
import { getCatalog, isWednesday } from "@/lib/catalog";

// As mesmas fontes do catálogo em PDF: Montserrat na capa, Poppins no resto.
const montserrat = Montserrat({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-montserrat", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-poppins", display: "swap" });

/** Como no PDF: até 13 itens por "página"; categoria com 2 fotos continua na página seguinte com a 2ª foto. */
const PER_PAGE = 13;

export const revalidate = 60;

export default async function Home() {
  const c = await getCatalog();
  const pages: Page[] = [];

  const kits = c.kits.filter((k) => k.available);
  if (kits.length) {
    const quarta = isWednesday() ? kits.filter((k) => k.promo_quarta && k.old_price).map((k) => k.name) : [];
    pages.push({
      id: "kits",
      title: "Kits e Promoções",
      subtitle: quarta.length ? `hoje é quarta: ${quarta.join(", ")} em promoção` : null,
      photo: "/hero/tbone.webp",
      items: kits.map((k) => ({ id: "kit-" + k.id, name: k.name, price: k.price, was: k.old_price, unit: "kit", details: k.items, badge: k.badge })),
    });
  }

  for (const cat of c.categories) {
    const items = cat.products
      .filter((p) => p.available)
      .map((p) => {
        const price = effectivePrice(p);
        return { id: p.id, name: p.name, price, was: price < p.price ? p.price : null, unit: p.unit as string };
      });
    const photos = cat.photos.length ? cat.photos : [null];
    photos.forEach((photo, i) => {
      const last = i === photos.length - 1;
      const slice = items.slice(i * PER_PAGE, last ? undefined : (i + 1) * PER_PAGE);
      if (slice.length) pages.push({ id: `${cat.slug}-${i}`, title: cat.name, subtitle: null, photo, items: slice });
    });
  }

  return (
    <div className={`${montserrat.variable} ${poppins.variable}`}>
      <SimpleCatalog settings={c.settings} pages={pages} />
    </div>
  );
}
