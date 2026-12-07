"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { SHEET_TAG } from "@/lib/catalog";
import { slugify } from "@/lib/format";
import { appendProduct, deleteProductRow, readTabs, writeCells } from "@/lib/google";
import { money, no } from "@/lib/sheet";
import { isLogged, logIn, logOut } from "./auth";

export type State = { ok?: string; error?: string; at?: number } | null;

export async function entrar(form: FormData) {
  redirect((await logIn(String(form.get("senha") ?? ""))) ? "/painel" : "/painel?erro=1");
}

export async function sair() {
  await logOut();
  redirect("/painel");
}

const MUDOU = "A planilha mudou enquanto você editava. Recarregue a página e faça de novo.";
const txt = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const sim = (v: boolean) => (v ? "Sim" : "Não");

/**
 * Grava só as linhas que mudaram. Cada linha vem com o nome do produto (n<linha>) e só é gravada
 * se a planilha ainda tiver esse nome nessa linha: se alguém mexeu nela no meio, nada é gravado.
 */
export async function salvar(_: State, fd: FormData): Promise<State> {
  if (!(await isLogged())) return { error: "Sua sessão acabou. Recarregue a página e entre de novo." };
  try {
    const [prod, kits] = await readTabs();

    const remover = Number(fd.get("remover"));
    if (remover) {
      const nome = prod[remover - 1]?.[1]?.trim();
      if (remover < 2 || !nome || nome !== txt(fd, `n${remover}`)) return { error: MUDOU };
      await deleteProductRow(remover);
      revalidateTag(SHEET_TAG);
      return { ok: `${nome} saiu do catálogo.`, at: Date.now() };
    }

    const data: { range: string; values: (string | number)[][] }[] = [];
    let changed = 0;

    for (let row = 2; row <= prod.length; row++) {
      if (!fd.has(`n${row}`)) continue;
      const r = prod[row - 1];
      if (r?.[1]?.trim() !== txt(fd, `n${row}`)) return { error: MUDOU };
      const price = money(txt(fd, `c${row}`));
      const promoTxt = txt(fd, `p${row}`);
      const promo = money(promoTxt);
      if (price === null) return { error: `Confira o preço de ${r[1]}.` };
      if (promoTxt && promo === null) return { error: `Confira a promoção de ${r[1]}.` };
      const on = fd.has(`d${row}`);
      if (price !== money(r[2]) || promo !== money(r[3]) || on !== !no(r[5])) {
        data.push({ range: `Produtos!C${row}:D${row}`, values: [[price, promo ?? ""]] }, { range: `Produtos!F${row}`, values: [[sim(on)]] });
        changed++;
      }
    }

    for (let row = 2; row <= kits.length; row++) {
      if (!fd.has(`kn${row}`)) continue;
      const r = kits[row - 1];
      if (r?.[0]?.trim() !== txt(fd, `kn${row}`)) return { error: MUDOU };
      const price = money(txt(fd, `kc${row}`));
      const wasTxt = txt(fd, `kd${row}`);
      const was = money(wasTxt);
      if (price === null) return { error: `Confira o preço do ${r[0]}.` };
      if (wasTxt && was === null) return { error: `Confira o "preço de" do ${r[0]}.` };
      const on = fd.has(`ka${row}`);
      if (price !== money(r[2]) || was !== money(r[3]) || on !== !no(r[6])) {
        data.push({ range: `Kits!C${row}:D${row}`, values: [[price, was ?? ""]] }, { range: `Kits!G${row}`, values: [[sim(on)]] });
        changed++;
      }
    }

    const nome = txt(fd, "novo_nome");
    let novo: (string | number)[] | null = null;
    if (nome) {
      const price = money(txt(fd, "novo_preco"));
      const cat = txt(fd, "novo_cat");
      if (!cat) return { error: "Escolha a categoria do produto novo." };
      if (price === null) return { error: "Confira o preço do produto novo." };
      if (prod.some((r) => slugify(r[1] ?? "") === slugify(nome))) return { error: `Já existe um produto chamado ${nome}.` };
      novo = [cat, nome, price, "", txt(fd, "novo_un") === "un" ? "un" : "kg", "Sim"];
    }

    if (!changed && !novo) return { ok: "Nada mudou." };
    if (data.length) await writeCells(data);
    if (novo) await appendProduct(novo);
    revalidateTag(SHEET_TAG);
    const parts = [changed && `${changed} ${changed === 1 ? "item atualizado" : "itens atualizados"}`, novo && `${nome} entrou no catálogo`].filter(Boolean);
    return { ok: `Salvo! ${parts.join(" e ")}.`, at: Date.now() };
  } catch (e) {
    console.error(e);
    return { error: "Não consegui falar com a planilha. Tente de novo em instantes." };
  }
}
