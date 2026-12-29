"use client";

import Car from "./Car";
import type { Reservation, Ride } from "@/lib/types";
import { seatStates } from "@/lib/seats";
import { toMinutes } from "@/lib/day";
import { SHUTTLE_AT } from "@/lib/options";

type Props = {
  rides: Ride[];
  reservations: Reservation[];
  myId: string;
  loading: boolean;
  popKey: string | null;
  onSeat: (ride: Ride, index: number) => void;
  onGoGive: () => void;
};

export default function FindView({ rides, reservations, myId, loading, popKey, onSeat, onGoGive }: Props) {
  const totalFree = rides.reduce(
    (sum, ride) => sum + seatStates(ride, reservations, myId).filter((s) => s.kind === "open").length,
    0
  );

  return (
    <section>
      <div className="lot-title">
        <h2>Bugün otoparkta</h2>
        {!loading && rides.length > 0 && (
          <span>
            {rides.length} araba, {totalFree} boş yer
          </span>
        )}
      </div>

      {loading ? (
        <div className="lot empty">
          <p>Otopark yükleniyor…</p>
        </div>
      ) : rides.length === 0 ? (
        <div className="lot empty">
          <p className="empty-title">Henüz kimse arabasını açmadı.</p>
          <p>Arabası olan biri boş koltuklarını açınca burada belirir.</p>
          <button className="btn small" type="button" onClick={onGoGive}>
            Arabam var, yer açayım
          </button>
        </div>
      ) : (
        <div className="lot">
          {rides.map((ride) => {
            const seats = seatStates(ride, reservations, myId);
            const free = seats.filter((s) => s.kind === "open").length;
            const mine = seats.some((s) => s.kind === "me");
            const own = ride.owner_id === myId;
            const late = toMinutes(ride.leaves_at) > toMinutes(SHUTTLE_AT);
            const pop = popKey?.startsWith(`${ride.id}:`) ? Number(popKey.split(":")[1]) : null;
            return (
              <div key={ride.id} className="spot">
                <Car
                  color={ride.color}
                  ownerName={ride.owner_name}
                  ownerInitials={ride.owner_initials}
                  seats={seats}
                  mode="find"
                  popSeat={pop}
                  dim={!free && !mine}
                  onSeat={(i) => onSeat(ride, i)}
                />
                <div className="meta">
                  <div className="who">{ride.owner_name}</div>
                  {ride.owner_role && <div className="role">{ride.owner_role}</div>}
                  <div className="chips">
                    <span className="chip">{ride.leaves_at} çıkış</span>
                    <span className="chip">Yön: {ride.direction}</span>
                    {ride.gate && <span className="chip">Buluşma: {ride.gate}</span>}
                    {own && <span className="chip mine">Senin araban</span>}
                    {mine && <span className="chip mine">Yerin burada</span>}
                    {free > 0 ? (
                      <span className="chip free">{free} boş yer</span>
                    ) : (
                      !mine && <span className="chip none">Dolu</span>
                    )}
                    {late && <span className="chip late">Servisten sonra</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="rule">
        Kural basit: günde bir koltuk, ilk dokunan alır. Fikrin değişirse koltuğuna tekrar dokun, bırakırsın.
      </p>
    </section>
  );
}
