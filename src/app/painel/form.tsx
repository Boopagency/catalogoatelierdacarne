"use client";

import { startTransition, useActionState } from "react";
import { slugify } from "@/lib/format";
import { salvar, type State } from "./actions";

export type Row = { row: number; cat: string; name: string; price: string; promo: string; unit: "kg" | "un"; on: boolean };
export type KitRow = { row: number; name: string; price: string; was: string; quarta: boolean; on: boolean };

const RED = "#800707";
const PRICE = "\\s*(R\\$)?\\s*\\d{1,5}([.,]\\d{1,2})?\\s*"; // 69,99 · 69.9 · R$ 70
const input = "mt-1 h-12 w-full border border-line-strong bg-surface px-3 text-[18px] tabular-nums focus:border-tan focus:outline-none";
const card = "border-b border-line py-4 has-[input[type=checkbox]:not(:checked)]:opacity-55";

function Money({ name, label, value, required }: { name: string; label: string; value: string; required?: boolean }) {
  return (
    <label className="block min-w-0 text-[14px] text-ink-2">
      {label}
      <input name={name} defaultValue={value} required={required} pattern={PRICE} inputMode="decimal" placeholder={required ? "" : "sem"} className={input} />
    </label>
  );
}

function OnSale({ name, on }: { name: string; on: boolean }) {
  return (
    <label className="flex h-12 items-center gap-2 self-end text-[16px]">
      <input type="checkbox" name={name} defaultChecked={on} className="size-6 accent-[#800707]" />
      À venda
    </label>
  );
}

export function PainelForm({ rows, kits }: { rows: Row[]; kits: KitRow[] }) {
  const [state, action, pending] = useActionState<State, FormData>(salvar, null);
  const send = (fd: FormData) => startTransition(() => action(fd));
  const cats = [...new Set(rows.map((r) => r.cat))];

  const remove = (r: Row) => {
    if (!confirm(`Tirar "${r.name}" do catálogo? Isso apaga a linha da planilha.`)) return;
    const fd = new FormData();
    fd.set("remover", String(r.row));
    fd.set(`n${r.row}`, r.name);
    send(fd);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send(new FormData(e.currentTarget));
      }}
    >
      <p className="text-ink-2">
        Mude o que precisar e toque em <b className="text-ink">Salvar</b>. O site atualiza na hora. Desmarque <b className="text-ink">À venda</b> quando acabar.
      </p>

      <nav className="mt-4 flex flex-wrap gap-2">
        {[...(kits.length ? ["Kits"] : []), ...cats].map((c) => (
          <a key={c} href={`#${slugify(c)}`} className="border border-line-strong px-3 py-2 text-[15px]">
            {c}
          </a>
        ))}
      </nav>

      {/* key muda depois de salvar: o formulário de produto novo volta vazio */}
      <details key={state?.at} className="mt-6 border border-line-strong bg-surface p-4">
        <summary className="cursor-pointer text-[18px] font-bold">＋ Adicionar produto novo</summary>
        <div className="mt-4 grid gap-3">
          <label className="text-[14px] text-ink-2">
            Categoria
            <select name="novo_cat" defaultValue="" className={input}>
              <option value="" disabled>Escolha</option>
              {cats.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="text-[14px] text-ink-2">
            Nome
            <input name="novo_nome" maxLength={60} className={input} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <Money name="novo_preco" label="Preço" value="" />
            <label className="text-[14px] text-ink-2">
              Vendido por
              <select name="novo_un" className={input}>
                <option value="kg">quilo</option>
                <option value="un">unidade</option>
              </select>
            </label>
          </div>
          <p className="text-[14px] text-muted">Toque em Salvar para colocar no site. Ele entra no fim da categoria.</p>
        </div>
      </details>

      {kits.length > 0 && (
        <section id="kits" className="scroll-mt-4 pt-8">
          <h2 className="sign border-b-2 py-2 text-[24px] font-bold" style={{ borderColor: RED }}>Kits</h2>
          {kits.map((k) => (
            <div key={`${k.row}:${k.name}`} className={card}>
              <input type="hidden" name={`kn${k.row}`} value={k.name} />
              <p className="text-[18px] font-bold">{k.name}</p>
              <div className="mt-2 grid grid-cols-[1fr_1fr_auto] gap-3">
                <Money name={`kc${k.row}`} label={k.quarta ? "Preço na quarta" : "Preço"} value={k.price} required />
                <Money name={`kd${k.row}`} label={k.quarta ? "Preço nos outros dias" : "Preço de (riscado)"} value={k.was} />
                <OnSale name={`ka${k.row}`} on={k.on} />
              </div>
            </div>
          ))}
        </section>
      )}

      {cats.map((c) => (
        <section key={c} id={slugify(c)} className="scroll-mt-4 pt-8">
          <h2 className="sign border-b-2 py-2 text-[24px] font-bold" style={{ borderColor: RED }}>{c}</h2>
          {rows
            .filter((r) => r.cat === c)
            .map((r) => (
              // a chave leva o nome: se uma linha some, as de baixo não herdam o que foi digitado
              <div key={`${r.row}:${r.name}`} className={card}>
                <input type="hidden" name={`n${r.row}`} value={r.name} />
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[18px] font-bold">{r.name}</p>
                  <button type="button" onClick={() => remove(r)} disabled={pending} className="shrink-0 text-[14px] text-muted underline underline-offset-4">
                    Remover
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-[1fr_1fr_auto] gap-3">
                  <Money name={`c${r.row}`} label={r.unit === "kg" ? "Preço do kg" : "Preço da unidade"} value={r.price} required />
                  <Money name={`p${r.row}`} label="Promoção" value={r.promo} />
                  <OnSale name={`d${r.row}`} on={r.on} />
                </div>
              </div>
            ))}
        </section>
      ))}

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line-strong bg-bg px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto max-w-[720px]">
          <p aria-live="polite" className={`min-h-6 text-[16px] ${state?.error ? "text-red-bright" : "text-ok"}`}>
            {pending ? "Salvando…" : (state?.error ?? state?.ok)}
          </p>
          <button disabled={pending} className="mt-2 h-14 w-full text-[19px] font-bold text-white disabled:opacity-60" style={{ background: RED }}>
            {pending ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </div>
    </form>
  );
}
