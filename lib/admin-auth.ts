import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "aydvm_admin";

/** Şifrenin kendisi cookie'ye yazılmaz; şifreden türetilen imza yazılır. */
function expectedToken(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  return createHmac("sha256", pw).update("arabanda-yer-var-mi:admin").digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function passwordMatches(input: string): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  return Boolean(pw) && safeEqual(input, pw as string);
}

export function tokenForCookie(): string {
  const t = expectedToken();
  if (!t) throw new Error("ADMIN_PASSWORD tanımlı değil.");
  return t;
}

export async function isAdmin(): Promise<boolean> {
  const t = expectedToken();
  if (!t) return false;
  const jar = await cookies();
  const v = jar.get(ADMIN_COOKIE)?.value;
  return Boolean(v) && safeEqual(v as string, t);
}
