"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Clock from "./Clock";
import Decor from "./Decor";
import HeroScene from "./HeroScene";
import FindView from "./FindView";
import GiveView, { type RideDraft } from "./GiveView";
import NameGate from "./NameGate";
import { getSupabase, MissingConfigError } from "@/lib/supabase";
import { loadProfile, saveProfile } from "@/lib/profile";
import { todayTR } from "@/lib/day";
import { seatErrorMessage, seatStates } from "@/lib/seats";
import type { Profile, Reservation, Ride } from "@/lib/types";

type Tab = "find" | "give";

export default function App() {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [tab, setTab] = useState<Tab>("find");

  const [rides, setRides] = useState<Ride[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const [popKey, setPopKey] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const say = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  // Ayar eksikse istemciyi almaya çalışırken patlamasın, kullanıcıya söylesin
  const client = useCallback(() => {
    try {
      return getSupabase();
    } catch (e) {
      say(e instanceof MissingConfigError ? "Supabase ayarları eksik, .env.local dosyasını kontrol et." : "Bağlantı kurulamadı.");
      return null;
    }
  }, [say]);

  // Profil tarayıcıda saklanıyor
  useEffect(() => {
    setProfile(loadProfile());
    setReady(true);
  }, []);

  const fetchAll = useCallback(async () => {
    try {
      const sb = getSupabase();
      const day = todayTR();
      const [r1, r2] = await Promise.all([
        sb.from("rides").select("*").eq("day", day).order("leaves_at").order("created_at"),
        sb.from("reservations").select("*").eq("day", day),
      ]);
      if (r1.error) throw r1.error;
      if (r2.error) throw r2.error;
      setRides(r1.data as Ride[]);
      setReservations(r2.data as Reservation[]);
      setError(null);
    } catch (e) {
      setError(e instanceof MissingConfigError ? e.message : "Sunucuya ulaşılamadı. İnternetini kontrol edip sayfayı yenile.");
    } finally {
      setLoading(false);
    }
  }, []);

  // İlk yükleme + gerçek zamanlı abonelik + uygulamaya dönünce tazeleme
  useEffect(() => {
    fetchAll();

    let channel: ReturnType<ReturnType<typeof getSupabase>["channel"]> | null = null;
    let debounce: ReturnType<typeof setTimeout> | null = null;
    const refresh = () => {
      if (debounce) clearTimeout(debounce);
      debounce = setTimeout(fetchAll, 150);
    };

    try {
      const sb = getSupabase();
      channel = sb
        .channel("otopark")
        .on("postgres_changes", { event: "*", schema: "public", table: "rides" }, refresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "reservations" }, refresh)
        .subscribe();
    } catch {
      // Ayar eksikse fetchAll hatayı zaten gösteriyor
    }

    const onVisible = () => document.visibilityState === "visible" && fetchAll();
    document.addEventListener("visibilitychange", onVisible);
    const poll = setInterval(fetchAll, 60_000); // telefon uykuya dalınca kopan bağlantılar ve gün dönümü için

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(poll);
      if (debounce) clearTimeout(debounce);
      if (channel) getSupabase().removeChannel(channel);
    };
  }, [fetchAll]);

  const myId = profile?.id ?? "";
  const myRide = rides.find((r) => r.owner_id === myId) ?? null;
  const myReservation = reservations.find((r) => r.passenger_id === myId) ?? null;

  // Yolcu: koltuk al / bırak / değiştir
  const onSeat = async (ride: Ride, seat: number) => {
    if (!profile || busy) return;
    const state = seatStates(ride, reservations, myId)[seat];
    const sb = client();
    if (!sb) return;

    if (state.kind === "me" && myReservation) {
      setBusy(true);
      setReservations((prev) => prev.filter((r) => r.id !== myReservation.id));
      const { error: err } = await sb.from("reservations").delete().eq("id", myReservation.id);
      setBusy(false);
      if (err) say("Bırakılamadı, tekrar dene.");
      else say("Koltuğu bıraktın, başkası alabilir.");
      fetchAll();
      return;
    }

    if (state.kind !== "open") return;
    if (ride.owner_id === myId) {
      say("Bu senin araban, sürücü koltuğu zaten senin.");
      return;
    }

    setBusy(true);
    const switching = Boolean(myReservation);
    const { error: err } = myReservation
      ? await sb.from("reservations").update({ ride_id: ride.id, seat }).eq("id", myReservation.id)
      : await sb.from("reservations").insert({
          ride_id: ride.id,
          day: ride.day,
          seat,
          passenger_id: profile.id,
          passenger_name: profile.name,
          passenger_initials: profile.initials,
          passenger_color: profile.color,
        });
    setBusy(false);

    if (err) {
      say(seatErrorMessage(err));
    } else {
      setPopKey(`${ride.id}:${seat}`);
      say(
        switching
          ? `Yerini değiştirdin. Çıkış ${ride.leaves_at}, buluşma: ${ride.gate ?? "kapı"}.`
          : `Koltuk senin! Çıkış ${ride.leaves_at}, buluşma: ${ride.gate ?? "kapı"}.`
      );
    }
    fetchAll();
  };

  // Araba sahibi: ilan aç / güncelle
  const onPublish = async (draft: RideDraft) => {
    if (!profile) return;
    const sb = client();
    if (!sb) return;
    setBusy(true);
    const isUpdate = Boolean(myRide);
    const { error: err } = await sb.from("rides").upsert(
      {
        day: myRide?.day ?? todayTR(),
        owner_id: profile.id,
        owner_name: profile.name,
        owner_initials: profile.initials,
        owner_role: profile.role || null,
        color: draft.color,
        leaves_at: draft.leaves_at,
        direction: draft.direction,
        gate: draft.gate,
        open_seats: draft.open_seats,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "day,owner_id" }
    );
    setBusy(false);
    if (err) {
      say("İlan kaydedilemedi, tekrar dene.");
      return;
    }
    const n = draft.open_seats.length;
    say(isUpdate ? "İlan güncellendi." : `${n} koltuk açıldı. Binen olursa burada görürsün.`);
    await fetchAll();
    if (!isUpdate) setTab("find");
  };

  const onRemove = async () => {
    if (!myRide) return;
    const sb = client();
    if (!sb) return;
    setBusy(true);
    const { error: err } = await sb.from("rides").delete().eq("id", myRide.id);
    setBusy(false);
    if (err) say("İlan kaldırılamadı, tekrar dene.");
    else say("İlanını kaldırdın.");
    fetchAll();
  };

  const onSaveProfile = (name: string, role: string) => {
    const p = saveProfile(name, role, profile);
    setProfile(p);
    setEditingProfile(false);
  };

  return (
    <>
      <Decor />
      <header className="hero">
        <HeroScene />
        <div className="hero-inner">
          <div className="brand">
            <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
              <rect width="64" height="64" rx="14" fill="#FF6B1A" />
              <rect x="12" y="20" width="40" height="24" rx="8" fill="#1A0D04" />
              <rect x="38" y="24" width="5" height="16" rx="2" fill="#FF6B1A" opacity=".55" />
              <circle cx="24" cy="27" r="3.5" fill="#FF6B1A" />
              <circle cx="24" cy="37" r="3.5" fill="#F2C230" />
            </svg>
            <h1>
              Arabanda
              <br />
              yer var mı?
            </h1>
          </div>
          <p className="lede">Kapıya 5 km var. Yürüme, bin.</p>
        </div>
      </header>

      <main className="app">
        <Clock />

        {error && (
          <div className="alert" role="alert">
            {error}
          </div>
        )}

        {!ready ? null : !profile || editingProfile ? (
          <NameGate
            initial={profile}
            onSave={onSaveProfile}
            onCancel={profile ? () => setEditingProfile(false) : undefined}
          />
        ) : (
          <>
            <div className="hello">
              <span>
                Merhaba <strong>{profile.name.split(" ")[0]}</strong>
              </span>
              <button type="button" className="link" onClick={() => setEditingProfile(true)}>
                Adını değiştir
              </button>
            </div>

            <div className="tabs" role="tablist">
              <button
                className="tab"
                role="tab"
                aria-selected={tab === "find"}
                onClick={() => setTab("find")}
                type="button"
              >
                Yer arıyorum
              </button>
              <button
                className="tab"
                role="tab"
                aria-selected={tab === "give"}
                onClick={() => setTab("give")}
                type="button"
              >
                Arabam var
              </button>
            </div>

            {tab === "find" ? (
              <FindView
                rides={rides}
                reservations={reservations}
                myId={myId}
                loading={loading}
                popKey={popKey}
                onSeat={onSeat}
                onGoGive={() => setTab("give")}
              />
            ) : (
              <GiveView
                key={myRide?.updated_at ?? "new"}
                profile={profile}
                myRide={myRide}
                reservations={reservations}
                busy={busy}
                onPublish={onPublish}
                onRemove={onRemove}
                onEditProfile={() => setEditingProfile(true)}
              />
            )}
          </>
        )}
      </main>

      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  );
}
