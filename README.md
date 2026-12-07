# Atelier da Carne · Catálogo digital

Catálogo online do Atelier da Carne (Portão, Curitiba), no visual do catálogo em PDF. Só mostra os preços: o
pedido é pelo WhatsApp da loja. A loja muda preços no painel `/painel`, que grava numa planilha do Google.

- **Catálogo (principal):** `/`
- **Catálogo completo** (fotos, mapa de cortes, busca): `/completo`
- **Painel de preços** (com senha): `/painel`

Stack: Next.js 15 (App Router) · Tailwind CSS 4 · Vercel. Sem banco de dados.

## Painel de preços

Em `/painel` a loja muda preço, promoção e "à venda", adiciona e remove produtos e mexe no preço dos kits. O painel
grava na planilha (abaixo) e o site atualiza na hora. Para ligar:

1. No [Google Cloud](https://console.cloud.google.com), num projeto da conta da Boop: ative a **Google Sheets API**,
   crie uma **conta de serviço** (sem papéis) e, nela, *Chaves → Adicionar chave → JSON*.
2. Compartilhe a planilha com o e-mail da conta de serviço (`...@....iam.gserviceaccount.com`) como **Editor**.
3. Na Vercel (*Settings → Environment Variables*), e depois *Redeploy*:
   - `GOOGLE_SERVICE_ACCOUNT`: o conteúdo inteiro do arquivo JSON da chave
   - `SHEET_ID`: o id no link da planilha (`docs.google.com/spreadsheets/d/<SHEET_ID>/edit`)
   - `PAINEL_SENHA`: a senha do painel (longa; trocar a senha desconecta todo mundo)

Com essas variáveis, o site lê a planilha pela API (sem a espera de ~5 min do "Publicar na Web") e `SHEET_URL`
deixa de ser usada.

## Preços: planilha do Google

A planilha tem duas abas lidas pelo site (não renomeie as abas nem a primeira linha):

| Aba | Colunas |
| --- | --- |
| **Produtos** | Categoria · Produto · Preço · Promoção · Unidade (`kg`/`un`) · Disponível (`Sim`/`Não`) |
| **Kits** | Kit · O que vem (separado por `\|`) · Preço · Preço de (riscado) · Promoção só na quarta · Selo · Disponível |

- Sem o painel: publicada em *Arquivo → Compartilhar → Publicar na Web*, com o link na variável `SHEET_URL` da
  Vercel (aceita `/pub` ou `/pubhtml`). O Google leva até ~5 minutos para refletir uma edição.
- Editou direto na planilha? O site relê a cada 1 minuto.
- Linha com preço inválido ou `Disponível = Não` some do site. Se a planilha não responder ou não tiver o cabeçalho
  esperado, o site continua mostrando a última versão boa.
- Kit com **Promoção só na quarta = Sim**: na quarta (horário de Brasília) cobra o *Preço* com o *Preço de* riscado;
  nos outros dias cobra o *Preço de*.

Sem planilha nenhuma, os preços vêm de `src/data/catalog.json`.

## Onde está cada coisa

| Parte | Onde |
| --- | --- |
| Leitura da planilha | `src/lib/sheet.ts` (teste: `npm test`) e `src/lib/google.ts` (API) |
| Painel | `src/app/painel/*` |
| Textos, capas, mapa de cortes e preços de reserva | `src/data/catalog.json` |
| Catálogo | `src/app/page.tsx` + `src/components/store/simple-catalog.tsx` |
| Catálogo completo | `src/app/completo/page.tsx` + `src/components/store/*` |
| Mapa dos cortes (SVG) | `src/lib/anatomy.ts` + `src/components/cut-diagram.tsx` |

## Desenvolvimento

```bash
npm install
npm run dev
```
