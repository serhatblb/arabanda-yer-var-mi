"use client";

import { useEffect, useState } from "react";
import Car from "./Car";
import type { Profile, Reservation, Ride, SeatState } from "@/lib/types";
import {
  CAR_COLORS,
  CUSTOM_MAX,
  DEFAULT_DIRECTION,
  DIRECTIONS,
  MEETING_POINTS,
  SEAT_COUNT,
  TIMES,
} from "@/lib/options";

export type RideDraft = {
  open_seats: number[];
  leaves_at: string;
  direction: string;
  gate: string;
  color: string;
};

type Props = {
  profile: Profile;
  myRide: Ride | null;
  reservations: Reservation[];
  busy: boolean;
  onPublish: (draft: RideDraft) => void;
  onRemove: () => void;
  onEditProfile: () => void;
};

/** Hazır seçenekler + "Başka" ile serbest metin. Kayıtlı değer listede yoksa serbest metin olarak açılır. */
function useChoice(options: string[], saved: string | null | undefined, fallback: string) {
  const startsCustom = Boolean(saved && !options.includes(saved));
  const [picked, setPicked] = useState(startsCustom || !saved ? fallback : saved);
  const [custom, setCustom] = useState(startsCustom);
  const [text, setText] = useState(startsCustom ? (saved as string) : "");
  const value = custom ? text.trim() : picked;
  return { picked, setPicked, custom, setCustom, text, setText, value };
}

function ChoicePicks({
  id,
  label,
  options,
  otherLabel,
  placeholder,
  choice,
}: {
  id: string;
  label: string;
  options: string[];
  otherLabel: string;
  placeholder: string;
  choice: ReturnType<typeof useChoice>;
}) {
  return (
    <>
      <p className="q">{label}</p>
      <div className="picks">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className="pick"
            aria-pressed={!choice.custom && choice.picked === o}
            onClick={() => {
              choice.setPicked(o);
              choice.setCustom(false);
            }}
          >
            {o}
          </button>
        ))}
        <button
          type="button"
          className="pick pick-add"
          aria-pressed={choice.custom}
          onClick={() => choice.setCustom(true)}
        >
          + {otherLabel}
        </button>
      </div>
      {choice.custom && (
        <label className="field custom-dir">
          <span className="sr-only">{label}</span>
          <input
            id={id}
            value={choice.text}
            onChange={(e) => choice.setText(e.target.value)}
            placeholder={placeholder}
            maxLength={CUSTOM_MAX}
            autoFocus
          />
        </label>
      )}
    </>
  );
}

export default function GiveView({ profile, myRide, reservations, busy, onPublish, onRemove, onEditProfile }: Props) {
  const reserved = reservations.filter((r) => myRide && r.ride_id === myRide.id);
  const reservedSeats = reserved.map((r) => r.seat);

  const [open, setOpen] = useState<number[]>(myRide?.open_seats ?? []);
  const [time, setTime] = useState(myRide?.leaves_at ?? TIMES[1]);
  const [color, setColor] = useState(myRide?.color ?? CAR_COLORS[0]);
  const direction = useChoice(DIRECTIONS, myRide?.direction, DEFAULT_DIRECTION);
  const meeting = useChoice(MEETING_POINTS, myRide?.gate, MEETING_POINTS[0]);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (!confirmRemove) return;
    const id = setTimeout(() => setConfirmRemove(false), 3000);
    return () => clearTimeout(id);
  }, [confirmRemove]);

  const seats: SeatState[] = Array.from({ length: SEAT_COUNT }, (_, i) => {
    const r = reserved.find((x) => x.seat === i);
    if (r) return { kind: "taken", name: r.passenger_name, initials: r.passenger_initials, color: r.passenger_color };
    return open.includes(i) ? { kind: "open" } : { kind: "closed" };
  });

  const toggle = (i: number) => {
    if (reservedSeats.includes(i)) return;
    setOpen((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i].sort()));
  };

  const freeCount = open.filter((i) => !reservedSeats.includes(i)).length;
  const hasSeats = freeCount > 0 || reservedSeats.length > 0;
  const canPublish = hasSeats && direction.value.length > 0 && meeting.value.length > 0;

  const publish = () => {
    const all = Array.from(new Set([...open, ...reservedSeats])).sort();
    onPublish({ open_seats: all, leaves_at: time, direction: direction.value, gate: meeting.value, color });
  };

  let cta: string;
  if (busy) cta = "Kaydediliyor…";
  else if (!hasSeats) cta = "Önce bir koltuk aç";
  else if (!direction.value) cta = "Yönü yaz";
  else if (!meeting.value) cta = "Buluşma yerini yaz";
  else if (myRide) cta = "İlanı güncelle";
  else cta = `${freeCount} koltuğu aç`;

  return (
    <section className="panel">
      <h2>{myRide ? "Bugünkü ilanın" : "Arabanda bugün kaç yer var?"}</h2>
      <p>
        {myRide
          ? reserved.length
            ? `${reserved.map((r) => r.passenger_name).join(", ")} seninle geliyor.`
            : "Henüz binen yok. Biri koltuk kapınca burada görünür."
          : "Boş koltuklara dokun. Açtıkların herkese boş yer olarak görünür."}
      </p>

      <div className="stage">
        <Car
          color={color}
          ownerName={profile.name}
          ownerInitials={profile.initials}
          seats={seats}
          mode="owner"
          onSeat={toggle}
        />
      </div>

      <div className="owner-line">
        <span>
          <strong>{profile.name}</strong>
          {profile.role ? `, ${profile.role}` : ""}
        </span>
        <button type="button" className="link" onClick={onEditProfile}>
          Düzenle
        </button>
      </div>

      <p className="q">Kaçta çıkıyorsun?</p>
      <div className="picks">
        {TIMES.map((t) => (
          <button key={t} type="button" className="pick" aria-pressed={time === t} onClick={() => setTime(t)}>
            {t}
          </button>
        ))}
      </div>

      <ChoicePicks
        id="custom-direction"
        label="Hangi yöne?"
        options={DIRECTIONS}
        otherLabel="Başka yön"
        placeholder="Örn. Bayır, Kartaltepe, Otogar"
        choice={direction}
      />

      <ChoicePicks
        id="custom-meeting"
        label="Nerede buluşalım?"
        options={MEETING_POINTS}
        otherLabel="Diğer"
        placeholder="Örn. Çelikhane girişi"
        choice={meeting}
      />

      <p className="q">Araban ne renk olsun?</p>
      <div className="swatches">
        {CAR_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            className="swatch"
            style={{ background: c }}
            aria-pressed={color === c}
            aria-label={`Renk ${c}`}
            onClick={() => setColor(c)}
          />
        ))}
      </div>

      <button className="btn" type="button" disabled={!canPublish || busy} onClick={publish}>
        {cta}
      </button>

      {myRide && (
        <button
          className={`btn ghost${confirmRemove ? " danger" : ""}`}
          type="button"
          disabled={busy}
          onClick={() => (confirmRemove ? onRemove() : setConfirmRemove(true))}
        >
          {confirmRemove ? "Kaldırmak için tekrar dokun" : "İlanı kaldır"}
        </button>
      )}
    </section>
  );
}
