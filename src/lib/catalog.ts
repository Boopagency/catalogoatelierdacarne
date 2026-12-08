import "server-only";
import { unstable_cache } from "next/cache";
import raw from "@/data/catalog.json";
import { apiReady, readTabs } from "./google";
import { catalogFromRows, getSheetCatalog, slug } from "./sheet";
import type { Catalog, Unit } from "./types";

/** Catálogo de reserva do catalog.json: fotos de cada categoria, contatos e preços para quando não há planilha. */
function rawCatalog(): Catalog {
  return {
    settings: raw.settings,
    categories: raw.categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      photos: c.photos,
      products: (c.products as { n: string; p: number; u?: Unit }[]).map((p) => ({ id: slug(p.n), name: p.n, unit: p.u ?? "kg", price: p.p, promo_price: null })),
    })),
    kits: (raw.kits as { name: string; items: string[]; price: number; old_price?: number; promo_quarta?: boolean; badge?: string }[]).map((k) => ({
      id: slug(k.name),
      name: k.name,
      items: k.items,
      price: k.price,
      old_price: k.old_price ?? null,
      promo_quarta: Boolean(k.promo_quarta),
      badge: k.badge ?? null,
    })),
  };
}

/** Kit com promoção "só às quartas": nos outros dias volta ao preço "de" (horário de Brasília). */
export function isWednesday() {
  return new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short" }).format(new Date()) === "Wed";
}
function applyWednesday(c: Catalog): Catalog {
  if (isWednesday()) return c;
  return {
    ...c,
    kits: c.kits.map((k) => (k.promo_quarta && k.old_price ? { ...k, price: k.old_price, old_price: null } : k)),
  };
}

/** Painel salva → revalidateTag("sheet") e o site já mostra. Fora isso, relê a cada 60 s. */
export const SHEET_TAG = "sheet";
const readTabsCached = unstable_cache(readTabs, ["sheet-tabs"], { revalidate: 60, tags: [SHEET_TAG] });

/** Preços da planilha: pela API (painel) ou pelo link publicado (SHEET_URL); sem nenhum, do catalog.json. */
export async function getCatalog(): Promise<Catalog> {
  const base = rawCatalog();
  const sheet = process.env.SHEET_URL;
  const c = apiReady() ? catalogFromRows(base, ...(await readTabsCached())) : sheet ? await getSheetCatalog(sheet, base) : base;
  return applyWednesday(c);
}
