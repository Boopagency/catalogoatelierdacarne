const brlFmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const brl = (n: number) => brlFmt.format(n).replace(/ /g, " ");

export const effectivePrice = (p: { price: number; promo_price: number | null }) =>
  p.promo_price !== null && p.promo_price < p.price ? p.promo_price : p.price;
