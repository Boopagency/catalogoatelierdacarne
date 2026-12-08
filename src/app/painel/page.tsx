import type { Metadata } from "next";
import { apiReady, readTabs } from "@/lib/google";
import { money, no } from "@/lib/sheet";
import { entrar, sair } from "./actions";
import { isLogged } from "./auth";
import { PainelForm, type KitRow, type Row } from "./form";

export const metadata: Metadata = { title: "Painel", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic"; // senha e planilha lidas a cada visita

const fmt = (v: string | undefined) => money(v)?.toFixed(2).replace(".", ",") ?? "";

export default async function Painel({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  if (!apiReady() || !process.env.PAINEL_SENHA) {
    return (
      <Shell>
        <p className="text-[18px]">O painel ainda não foi ligado.</p>
        <p className="mt-2 text-muted">Faltam na Vercel as variáveis GOOGLE_SERVICE_ACCOUNT, SHEET_ID e PAINEL_SENHA (veja o README).</p>
      </Shell>
    );
  }

  if (!(await isLogged())) {
    const { erro } = await searchParams;
    return (
      <Shell>
        <form action={entrar} className="mx-auto mt-10 max-w-sm">
          <label htmlFor="senha" className="block text-[18px]">Senha do painel</label>
          <input id="senha" name="senha" type="password" required autoFocus autoComplete="current-password" className="mt-2 h-14 w-full border border-line-strong bg-surface px-4 text-[18px] focus:border-tan focus:outline-none" />
          {erro && <p className="mt-2 text-[16px] text-red-bright">Senha errada. Tente de novo.</p>}
          <button className="mt-4 h-14 w-full bg-red text-[18px] font-semibold text-white">Entrar</button>
        </form>
      </Shell>
    );
  }

  let tabs: Awaited<ReturnType<typeof readTabs>>;
  try {
    tabs = await readTabs();
  } catch (e) {
    console.error(e);
    return (
      <Shell logged>
        <p className="text-[18px]">Não consegui abrir a planilha.</p>
        <p className="mt-2 text-muted">Confira se ela está compartilhada com o e-mail da conta de serviço como editor e recarregue a página.</p>
      </Shell>
    );
  }
  const [prod, kits] = tabs;
  const rows: Row[] = prod
    .map((r, i) => ({ row: i + 1, cat: r[0]?.trim() ?? "", name: r[1]?.trim() ?? "", price: fmt(r[2]), promo: fmt(r[3]), unit: r[4]?.trim() === "un" ? ("un" as const) : ("kg" as const), on: !no(r[5]) }))
    .filter((r) => r.row > 1 && r.name && r.cat);
  const kitRows: KitRow[] = kits
    .map((r, i) => ({ row: i + 1, name: r[0]?.trim() ?? "", price: fmt(r[2]), was: fmt(r[3]), quarta: /^s/i.test(r[4]?.trim() ?? ""), on: !no(r[6]) }))
    .filter((r) => r.row > 1 && r.name);

  return (
    <Shell logged>
      <PainelForm rows={rows} kits={kitRows} />
    </Shell>
  );
}

function Shell({ children, logged }: { children: React.ReactNode; logged?: boolean }) {
  return (
    <div className="mx-auto min-h-dvh max-w-[720px] px-4 pb-40 text-[17px]">
      <header className="flex items-center gap-3 border-b border-line py-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-mark.png" alt="" className="w-10" />
        <h1 className="font-display flex-1 text-[22px] font-bold uppercase leading-none">Painel de preços</h1>
        <a href="/" target="_blank" className="text-[15px] text-ink-2 underline underline-offset-4">Ver site</a>
        {logged && (
          <form action={sair}>
            <button className="text-[15px] text-ink-2 underline underline-offset-4">Sair</button>
          </form>
        )}
      </header>
      <main className="pt-6">{children}</main>
    </div>
  );
}
