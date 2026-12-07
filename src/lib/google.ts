// Planilha pela API do Google, com conta de serviço: o painel grava e o site lê na hora.
// GOOGLE_SERVICE_ACCOUNT = conteúdo do JSON da chave; SHEET_ID = id no link da planilha
// (docs.google.com/spreadsheets/d/<SHEET_ID>/edit). A planilha é compartilhada com o
// e-mail da conta de serviço como editor.
import "server-only";
import { createSign } from "node:crypto";

export const PRODUTOS_SHEET_ID = 0; // gid da aba Produtos

export const apiReady = () => Boolean(process.env.GOOGLE_SERVICE_ACCOUNT && process.env.SHEET_ID);

let cached: { token: string; exp: number } | undefined;

async function token() {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const { client_email, private_key } = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT!);
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const claims = { iss: client_email, scope: "https://www.googleapis.com/auth/spreadsheets", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 };
  const jwt = `${b64({ alg: "RS256", typ: "JWT" })}.${b64(claims)}`;
  const assertion = `${jwt}.${createSign("RSA-SHA256").update(jwt).sign(private_key, "base64url")}`;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Google recusou a conta de serviço (${res.status})`);
  const j = await res.json();
  cached = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return cached.token;
}

async function api(path: string, body?: object) {
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${process.env.SHEET_ID}${path}`, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${await token()}`, "content-type": "application/json" },
    body: body && JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Planilha respondeu ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

type Rows = string[][];

/** Abas Produtos (A:F) e Kits (A:G) como texto. Linha 1 é o cabeçalho; rows[i] é a linha i+1. */
export async function readTabs(): Promise<[Rows, Rows]> {
  const j = await api(`/values:batchGet?ranges=${encodeURIComponent("Produtos!A:F")}&ranges=${encodeURIComponent("Kits!A:G")}&valueRenderOption=UNFORMATTED_VALUE`);
  const [p, k] = j.valueRanges.map((r: { values?: unknown[][] }) => (r.values ?? []).map((row) => row.map((v) => String(v ?? ""))));
  return [p, k];
}

type Cells = { range: string; values: (string | number)[][] }[];

// RAW: o texto entra como está (nada vira fórmula); número vai como número.
export const writeCells = (data: Cells) => api("/values:batchUpdate", { valueInputOption: "RAW", data });

export const appendProduct = (row: (string | number)[]) =>
  api(`/values/${encodeURIComponent("Produtos!A:F")}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, { values: [row] });

export const deleteProductRow = (row: number) =>
  api(":batchUpdate", { requests: [{ deleteDimension: { range: { sheetId: PRODUTOS_SHEET_ID, dimension: "ROWS", startIndex: row - 1, endIndex: row } } }] });
