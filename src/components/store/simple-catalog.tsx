import { brl } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";

export type Item = {
  id: string;
  name: string;
  price: number;
  was?: number | null;
  unit: string;
  details?: string[];
  badge?: string | null;
};
export type Page = { id: string; title: string; subtitle: string | null; photo: string | null; items: Item[] };

const RED = "#800707"; // vermelho das faixas e ícones do PDF
const montserrat = "font-[family-name:var(--font-montserrat)]";

const priceText = (n: number, u: string) => `${brl(n)}${u === "kg" ? " / kg" : u === "un" ? " / un" : ""}`;
const DOTS = ".".repeat(160);

export function SimpleCatalog({ settings, pages }: { settings: Settings; pages: Page[] }) {
  return (
    <div className="min-h-dvh bg-black font-[family-name:var(--font-poppins)] text-white">
      <main className="mx-auto max-w-[620px]">
        {/* Capa */}
        <section className="flex min-h-[100svh] flex-col items-center justify-between px-6 pb-[3svh] pt-[9svh] text-center">
          <h1 className={`${montserrat} leading-[1.05]`}>
            <span className="block text-[clamp(28px,8.4vw,46px)]">Catálogo de</span>
            <span className="block text-[clamp(40px,12vw,64px)] font-bold">PRODUTOS</span>
          </h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-mark.png" alt="Atelier da Carne" className="w-[50%] max-w-[300px]" />
          <p className="text-[clamp(18px,4.8vw,26px)] tracking-wide">ATELIER DA CARNE</p>
          <nav className="flex items-center gap-10" style={{ color: RED }}>
            {settings.instagram && (
              <a href={`https://instagram.com/${settings.instagram}`} target="_blank" rel="noopener" aria-label="Instagram">
                <InstagramIcon className="size-[60px]" />
              </a>
            )}
            {settings.maps_url && (
              <a href={settings.maps_url} target="_blank" rel="noopener" aria-label="Como chegar">
                <svg viewBox="0 0 24 24" className="size-[60px]" aria-hidden>
                  <path fill="currentColor" d="M12 2a7.5 7.5 0 0 0-7.5 7.5c0 5.6 7.5 12.5 7.5 12.5s7.5-6.9 7.5-12.5A7.5 7.5 0 0 0 12 2Zm0 10.3a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6Z" />
                </svg>
              </a>
            )}
            <a href={waLink(settings.whatsapp)} target="_blank" rel="noopener" aria-label="WhatsApp">
              <WhatsAppIcon className="size-[60px]" />
            </a>
          </nav>
          <a href={`#${pages[0]?.id ?? ""}`} aria-label="Ver produtos" className="animate-bounce" style={{ color: RED }}>
            <svg viewBox="0 0 64 96" className="h-16 w-11" aria-hidden>
              <path fill="currentColor" d="M26 0h12v62h22L32 96 4 62h22z" />
            </svg>
          </a>
        </section>

        {pages.map((p) => (
          <section key={p.id} id={p.id} className="scroll-mt-0">
            {p.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.photo} alt="" loading="lazy" className="aspect-[1241/533] w-full object-cover object-[center_35%]" />
            )}
            <header className="px-4 py-[14px] text-center" style={{ background: RED }}>
              <h2 className="text-[clamp(22px,6.2vw,34px)] leading-tight">{p.title}</h2>
              {p.subtitle && <p className="text-[clamp(12px,3.2vw,15px)]">({p.subtitle})</p>}
            </header>

            <ul className="px-[7%] pb-6 pt-7">
              {p.items.map((i) => (
                <li key={i.id} className="py-[7px]">
                  {i.badge && <p className="text-[13px] leading-tight" style={{ color: "#e05a5a" }}>{i.badge}</p>}
                  <p className="flex items-end text-[clamp(16px,4.4vw,22px)] leading-snug">
                    <span className="min-w-0">{i.name}</span>
                    <span className="min-w-[10px] flex-1 overflow-hidden whitespace-nowrap" aria-hidden>{DOTS}</span>
                    <span className="whitespace-nowrap">
                      {i.was ? <s className="mr-1.5 text-[0.8em] text-white/50">{brl(i.was)}</s> : null}
                      {priceText(i.price, i.unit)}
                    </span>
                  </p>
                  {i.details && i.details.length > 0 && <p className="mt-1 text-[13px] leading-relaxed text-white/55">{i.details.join(" · ")}</p>}
                </li>
              ))}
            </ul>
            <div className="flex justify-end px-[7%] pb-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-mark.png" alt="" loading="lazy" className="w-[52px] opacity-80" />
            </div>
          </section>
        ))}

        <p className="px-6 pb-6 text-center">
          <a href="/completo" className="text-[14px] text-white/50 underline underline-offset-4">
            Ver catálogo com fotos e mapa dos cortes
          </a>
        </p>
      </main>
    </div>
  );
}
