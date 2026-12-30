"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, isAdmin, passwordMatches, tokenForCookie } from "@/lib/admin-auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { initialsOf } from "@/lib/profile";
import { todayTR } from "@/lib/day";
import { CUSTOM_MAX, SEAT_COUNT } from "@/lib/options";

function done(message: string): never {
  revalidatePath("/yonetim");
  redirect(`/yonetim?m=${encodeURIComponent(message)}`);
}

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/yonetim");
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function login(formData: FormData) {
  const pw = String(formData.get("password") ?? "");
  if (!passwordMatches(pw)) redirect("/yonetim?hata=1");
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, tokenForCookie(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/yonetim",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/yonetim");
}

export async function logout() {
  const jar = await cookies();
  jar.delete({ name: ADMIN_COOKIE, path: "/yonetim" });
  redirect("/yonetim");
}

export async function updateRide(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const owner_name = str(formData, "owner_name");
  const owner_role = str(formData, "owner_role");
  const leaves_at = str(formData, "leaves_at");
  const direction = str(formData, "direction");
  const gate = str(formData, "gate");
  const seats = formData
    .getAll("seat")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n >= 0 && n < SEAT_COUNT);

  if (!owner_name || owner_name.length > 60) done("Ad 1-60 karakter olmalı.");
  if (!/^[0-2][0-9]:[0-5][0-9]$/.test(leaves_at)) done("Saat SS:DD biçiminde olmalı.");
  if (!direction || direction.length > CUSTOM_MAX) done(`Yön 1-${CUSTOM_MAX} karakter olmalı.`);
  if (gate.length > CUSTOM_MAX) done(`Buluşma yeri en fazla ${CUSTOM_MAX} karakter.`);

  const sb = getServerSupabase();
  // Yolcusu olan koltuk kapatılamaz: önce yolcuyu çıkarmak gerekir
  const { data: taken } = await sb.from("reservations").select("seat").eq("ride_id", id);
  const open_seats = Array.from(new Set([...seats, ...(taken ?? []).map((r) => r.seat as number)])).sort();

  const { error } = await sb
    .from("rides")
    .update({
      owner_name,
      owner_initials: initialsOf(owner_name),
      owner_role: owner_role || null,
      leaves_at,
      direction,
      gate: gate || null,
      open_seats,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) done("Kaydedilemedi: " + error.message);
  done("İlan güncellendi.");
}

export async function deleteRide(formData: FormData) {
  await requireAdmin();
  const { error } = await getServerSupabase().from("rides").delete().eq("id", str(formData, "id"));
  if (error) done("Silinemedi: " + error.message);
  done("İlan ve yolcuları silindi.");
}

export async function deleteReservation(formData: FormData) {
  await requireAdmin();
  const { error } = await getServerSupabase().from("reservations").delete().eq("id", str(formData, "id"));
  if (error) done("Çıkarılamadı: " + error.message);
  done("Yolcu çıkarıldı.");
}

export async function purgeOld() {
  await requireAdmin();
  const { error, count } = await getServerSupabase()
    .from("rides")
    .delete({ count: "exact" })
    .lt("day", todayTR());
  if (error) done("Temizlenemedi: " + error.message);
  done(`${count ?? 0} eski ilan silindi.`);
}

export async function purgeToday() {
  await requireAdmin();
  const { error, count } = await getServerSupabase()
    .from("rides")
    .delete({ count: "exact" })
    .eq("day", todayTR());
  if (error) done("Temizlenemedi: " + error.message);
  done(`Bugünün ${count ?? 0} ilanı silindi.`);
}
