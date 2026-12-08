import type { Metadata, Viewport } from "next";
import { Montserrat, Poppins } from "next/font/google";
import "./globals.css";

// As fontes do catálogo em PDF: Montserrat nos títulos, Poppins no resto.
const montserrat = Montserrat({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-montserrat", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-poppins", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://catalogoatelierdacarne.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Atelier da Carne · Catálogo",
    template: "%s · Atelier da Carne",
  },
  description:
    "Catálogo do Atelier da Carne: cortes especiais, bovinos, suínos, frango, linguiças, hambúrgueres e kits, com preço do dia.",
  icons: {
    icon: [{ url: "/brand/icon-192.png", sizes: "192x192" }],
    apple: "/brand/apple-icon.png",
  },
  openGraph: {
    title: "Atelier da Carne · Catálogo de produtos",
    description: "Cortes especiais com preço do dia. Peça pelo WhatsApp.",
    images: ["/brand/og.jpg"],
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${montserrat.variable} ${poppins.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
