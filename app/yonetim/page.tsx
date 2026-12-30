import type { Metadata } from "next";
import Link from "next/link";
import ConfirmSubmit from "@/components/ConfirmSubmit";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { todayTR } from "@/lib/day";
import { DIRECTIONS, MEETING_POINTS } from "@/lib/options";
import type { Reservation, Ride } from "@/lib/types";
import { deleteReservation, deleteRide, login, logout, purgeOld, purgeToday, updateRide } from "./actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Yönetim | Arabanda yer var mı?",
  robots: { index: false, follow: false },
};

const SEAT_LABELS = ["Ön koltuk", "Arka sol", "Arka orta", "Arka sağ"];

type RideWithPax = Ride & { reservations: Reservation[] };

function formatDay(day: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));
}

function TopBar({ authed }: { authed: boolean }) {
  return (
    <header className="admin-top">
      <div className="admin-top-inner">
        <div>
          <h1>Yönetim</h1>
          <p>İlanları düzenle, yolcu çıkar, eski kayıtları temizle.</p>
        </div>
        <nav>
          <Link href="/" className="admin-link">
            Uygulamaya dön
          </Link>
          {authed && (
            <form action={logout}>
              <button type="submit" className="admin-link as-button">
                Çıkış
              </button>
            </form>
          )}
        </nav>
      </div>
    </header>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ m?: string; hata?: string }>;
}) {
  const { m, hata } = await searchParams;
  const authed = await isAdmin();

  if (!authed) {
    return (
      <>
        <TopBar authed={false} />
        <main className="app app-admin">
          {!adminConfigured() ? (
            <div className="alert" role="alert">
              Yönetim şifresi tanımlı değil. Vercel&apos;de Settings &gt; Environment Variables bölümüne
              <strong> ADMIN_PASSWORD</strong> ekleyip yeniden deploy et.
            </div>
          ) : (
            <form className="panel gate" action={login}>
              <h2>Giriş</h2>
              <p>Yönetim şifresini gir.</p>
              {hata && (
                <div className="alert" role="alert">
                  Şifre yanlış.
                </div>
              )}
              <label className="field">
                <span>Şifre</span>
                <input id="admin-password" name="password" type="password" autoComplete="current-password" required />
              </label>
              <button className="btn" type="submit">
                Giriş yap
              </button>
            </form>
          )}
        </main>
      </>
    );
  }

  const today = todayTR();
  const { data, error } = await getServerSupabase()
    .from("rides")
    .select("*, reservations(*)")
    .order("day", { ascending: false })
    .order("leaves_at")
    .limit(300);

  const rides = (data ?? []) as RideWithPax[];
  const days = Array.from(new Set(rides.map((r) => r.day)));
  const todayRides = rides.filter((r) => r.day === today);
  const oldCount = rides.filter((r) => r.day < today).length;
  const todayPax = todayRides.reduce((n, r) => n + r.reservations.length, 0);

  return (
    <>
      <TopBar authed />
      <main className="app app-admin">
        {m && (
          <div className="notice" role="status">
            {m}
          </div>
        )}
        {error && (
          <div className="alert" role="alert">
            Kayıtlar okunamadı: {error.message}
          </div>
        )}

        <section className="panel admin-summary">
          <div className="stats">
            <div>
              <strong>{todayRides.length}</strong>
              <span>bugünkü ilan</span>
            </div>
            <div>
              <strong>{todayPax}</strong>
              <span>bugünkü yolcu</span>
            </div>
            <div>
              <strong>{oldCount}</strong>
              <span>eski ilan</span>
            </div>
          </div>
          <div className="admin-actions">
            <form action={purgeOld}>
              <ConfirmSubmit label="Eski günleri temizle" className="btn ghost" />
            </form>
            <form action={purgeToday}>
              <ConfirmSubmit label="Bugünü sıfırla" className="btn ghost" />
            </form>
          </div>
        </section>

        <datalist id="dl-directions">
          {DIRECTIONS.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
        <datalist id="dl-meeting">
          {MEETING_POINTS.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>

        {rides.length === 0 && <p className="rule">Hiç kayıt yok.</p>}

        {days.map((day) => (
          <section key={day} className="admin-day">
            <h2 className="day-title">
              {formatDay(day)}
              {day === today && <span className="chip-light">Bugün</span>}
            </h2>

            {rides
              .filter((r) => r.day === day)
              .map((ride) => {
                const takenSeats = ride.reservations.map((x) => x.seat);
                return (
                  <article key={ride.id} className="panel admin-ride">
                    <div className="admin-ride-head">
                      <span className="dot" style={{ background: ride.color }} aria-hidden="true" />
                      <div className="admin-ride-who">
                        <strong>{ride.owner_name}</strong>
                        <span>
                          {ride.leaves_at} çıkış, {ride.direction}
                          {ride.gate ? `, ${ride.gate}` : ""}
                        </span>
                      </div>
                      <form action={deleteRide}>
                        <input type="hidden" name="id" value={ride.id} />
                        <ConfirmSubmit label="İlanı sil" confirmLabel="Emin misin?" className="mini danger" />
                      </form>
                    </div>

                    <details className="admin-edit">
                      <summary>Düzenle</summary>
                      <form action={updateRide} className="admin-form">
                        <input type="hidden" name="id" value={ride.id} />
                        <label className="field">
                          <span>Ad soyad</span>
                          <input id={`name-${ride.id}`} name="owner_name" defaultValue={ride.owner_name} maxLength={60} required />
                        </label>
                        <label className="field">
                          <span>Ünvan ve birim</span>
                          <input id={`role-${ride.id}`} name="owner_role" defaultValue={ride.owner_role ?? ""} maxLength={80} />
                        </label>
                        <div className="admin-row">
                          <label className="field">
                            <span>Çıkış saati</span>
                            <input id={`time-${ride.id}`} name="leaves_at" type="time" defaultValue={ride.leaves_at} required />
                          </label>
                          <label className="field">
                            <span>Yön</span>
                            <input
                              id={`dir-${ride.id}`}
                              name="direction"
                              list="dl-directions"
                              defaultValue={ride.direction}
                              maxLength={40}
                              required
                            />
                          </label>
                        </div>
                        <label className="field">
                          <span>Buluşma yeri</span>
                          <input id={`gate-${ride.id}`} name="gate" list="dl-meeting" defaultValue={ride.gate ?? ""} maxLength={40} />
                        </label>
                        <fieldset className="seat-checks">
                          <legend>Açık koltuklar</legend>
                          {SEAT_LABELS.map((label, i) => {
                            const taken = takenSeats.includes(i);
                            return (
                              <label key={i} className={taken ? "taken" : undefined}>
                                <input
                                  type="checkbox"
                                  name="seat"
                                  value={i}
                                  defaultChecked={taken || ride.open_seats.includes(i)}
                                  disabled={taken}
                                />
                                {label}
                                {taken ? " (dolu)" : ""}
                              </label>
                            );
                          })}
                        </fieldset>
                        <p className="hint">Dolu koltuğu kapatmak için önce aşağıdan yolcuyu çıkar.</p>
                        <button className="btn small" type="submit">
                          Kaydet
                        </button>
                      </form>
                    </details>

                    <div className="admin-pax">
                      {ride.reservations.length === 0 ? (
                        <p className="hint">Yolcu yok.</p>
                      ) : (
                        <ul>
                          {ride.reservations
                            .slice()
                            .sort((a, b) => a.seat - b.seat)
                            .map((x) => (
                              <li key={x.id}>
                                <span className="dot small" style={{ background: x.passenger_color }} aria-hidden="true" />
                                <span className="pax-name">{x.passenger_name}</span>
                                <span className="pax-seat">{SEAT_LABELS[x.seat]}</span>
                                <form action={deleteReservation}>
                                  <input type="hidden" name="id" value={x.id} />
                                  <ConfirmSubmit label="Çıkar" confirmLabel="Emin misin?" className="mini" />
                                </form>
                              </li>
                            ))}
                        </ul>
                      )}
                    </div>
                  </article>
                );
              })}
          </section>
        ))}
      </main>
    </>
  );
}
