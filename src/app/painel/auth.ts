import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Uma senha só (PAINEL_SENHA). O cookie guarda um HMAC dela: trocar a senha derruba todo mundo.
const COOKIE = "painel";
const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
const session = (senha: string) => createHmac("sha256", senha).update("painel-atelier").digest("hex");

export async function isLogged() {
  const senha = process.env.PAINEL_SENHA;
  const c = (await cookies()).get(COOKIE)?.value;
  return Boolean(senha && c && same(c, session(senha)));
}

// ponytail: sem limite de tentativas; use uma senha longa. Limitar por IP se virar alvo.
export async function logIn(tentativa: string) {
  const senha = process.env.PAINEL_SENHA;
  if (!senha || !same(tentativa, senha)) return false;
  (await cookies()).set(COOKIE, session(senha), { httpOnly: true, secure: true, sameSite: "lax", path: "/painel", maxAge: 60 * 60 * 24 * 30 });
  return true;
}

export async function logOut() {
  (await cookies()).delete({ name: COOKIE, path: "/painel" });
}
