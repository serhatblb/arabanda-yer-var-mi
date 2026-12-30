import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Sadece sunucuda (Server Actions / Server Components) kullanılır.
 * SUPABASE_SECRET_KEY tanımlıysa onu kullanır (RLS'i aşar, ileride kurallar sıkılaşınca gerekli).
 * Tanımlı değilse uygulamanın public key'iyle çalışır; ilk sürümün açık RLS kurallarıyla bu yeterli.
 */
export function getServerSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase ayarları eksik.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
