export type Unit = "kg" | "un";

export type Settings = { whatsapp: string; instagram: string | null; maps_url: string | null };

export type Product = { id: string; name: string; unit: Unit; price: number; promo_price: number | null };

/** photos: fotos do catálogo em PDF, em ordem (a 2ª abre a continuação da lista). */
export type Category = { slug: string; name: string; photos: string[]; products: Product[] };

/** promo_quarta: o "de/por" só vale às quartas; nos outros dias cobra o preço "de". */
export type Kit = { id: string; name: string; items: string[]; price: number; old_price: number | null; promo_quarta: boolean; badge: string | null };

export type Catalog = { settings: Settings; categories: Category[]; kits: Kit[] };
