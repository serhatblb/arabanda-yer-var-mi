import type { Reservation, Ride, SeatState } from "./types";
import { SEAT_COUNT } from "./options";

export function seatStates(ride: Ride, reservations: Reservation[], myId: string | null): SeatState[] {
  return Array.from({ length: SEAT_COUNT }, (_, i): SeatState => {
    const r = reservations.find((x) => x.ride_id === ride.id && x.seat === i);
    if (r) {
      if (r.passenger_id === myId) return { kind: "me" };
      return { kind: "taken", name: r.passenger_name, initials: r.passenger_initials, color: r.passenger_color };
    }
    return ride.open_seats.includes(i) ? { kind: "open" } : { kind: "closed" };
  });
}

type PgError = { code?: string; message?: string; details?: string | null } | null;

export function seatErrorMessage(err: PgError): string {
  const text = `${err?.message ?? ""} ${err?.details ?? ""}`;
  if (err?.code === "23505" && text.includes("ride_id_seat")) return "Biri senden hızlıydı, koltuk kapıldı.";
  if (err?.code === "23505") return "Bugün zaten bir koltuğun var.";
  if (text.includes("seat_not_open")) return "Bu koltuk artık açık değil.";
  if (text.includes("own_car")) return "Bu senin araban, sürücü koltuğu zaten senin.";
  if (text.includes("ride_not_found")) return "Bu ilan kaldırılmış.";
  return "Bir şey ters gitti, tekrar dene.";
}
