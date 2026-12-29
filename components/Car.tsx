"use client";

import type { KeyboardEvent } from "react";
import type { SeatState } from "@/lib/types";

const ACCENT = "#FF6B1A";
const DARK = "#101214";
// 0: ön yolcu, 1-3: arka sıra (yukarıdan bakış, araba sağa bakıyor)
const SEATS = [
  { x: 166, y: 94 },
  { x: 98, y: 42 },
  { x: 98, y: 70 },
  { x: 98, y: 98 },
];
const DRIVER = { x: 166, y: 46 };

type Props = {
  color: string;
  ownerName: string;
  ownerInitials: string;
  seats: SeatState[];
  /** find: boş koltuğu al / kendi koltuğunu bırak. owner: koltukları aç/kapa */
  mode: "find" | "owner";
  onSeat?: (index: number) => void;
  popSeat?: number | null;
  dim?: boolean;
};

export default function Car({ color, ownerName, ownerInitials, seats, mode, onSeat, popSeat, dim }: Props) {
  const act = (i: number) => onSeat?.(i);
  const onKey = (i: number) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      act(i);
    }
  };

  return (
    <svg
      className={`car${dim ? " car-dim" : ""}`}
      viewBox="0 0 300 140"
      role="img"
      aria-label={`${ownerName} arabası, üstten görünüm`}
    >
      <defs>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3A4754" />
          <stop offset="1" stopColor="#151B21" />
        </linearGradient>
        <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".18" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".18" />
        </linearGradient>
      </defs>

      {/* gölge ve tekerlekler */}
      <ellipse cx="150" cy="128" rx="128" ry="10" fill="rgba(0,0,0,.35)" />
      <rect x="58" y="10" width="40" height="12" rx="4" fill="#08090B" />
      <rect x="204" y="10" width="40" height="12" rx="4" fill="#08090B" />
      <rect x="58" y="118" width="40" height="12" rx="4" fill="#08090B" />
      <rect x="204" y="118" width="40" height="12" rx="4" fill="#08090B" />

      {/* aynalar */}
      <path d="M186 20l8-7h6l-2 7z" fill={color} stroke="rgba(0,0,0,.35)" strokeWidth="1" />
      <path d="M186 120l8 7h6l-2-7z" fill={color} stroke="rgba(0,0,0,.35)" strokeWidth="1" />

      {/* gövde */}
      <rect x="16" y="18" width="268" height="104" rx="32" fill={color} />
      <rect x="16" y="18" width="268" height="104" rx="32" fill="url(#sheen)" />
      <rect x="16" y="18" width="268" height="104" rx="32" fill="none" stroke="rgba(0,0,0,.4)" strokeWidth="1.5" />

      {/* kaput çizgileri */}
      <path d="M232 30Q250 70 232 110" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="1.5" />
      <path d="M244 44h28M244 96h28" stroke="rgba(0,0,0,.12)" strokeWidth="1.5" />

      {/* camlar */}
      <rect x="196" y="30" width="20" height="80" rx="7" fill="url(#glass)" />
      <rect x="34" y="34" width="14" height="72" rx="6" fill="url(#glass)" />

      {/* kabin */}
      <rect x="58" y="27" width="132" height="86" rx="14" fill="rgba(10,12,14,.55)" />

      {/* farlar ve stoplar */}
      <rect x="273" y="28" width="7" height="18" rx="3" fill="#FFF3D1" />
      <rect x="273" y="94" width="7" height="18" rx="3" fill="#FFF3D1" />
      <rect x="18" y="30" width="5" height="16" rx="2" fill="#C93A3A" />
      <rect x="18" y="94" width="5" height="16" rx="2" fill="#C93A3A" />

      {/* sürücü + direksiyon */}
      <g transform={`translate(${DRIVER.x} ${DRIVER.y})`}>
        <title>{`${ownerName}, sürücü`}</title>
        <path d="M20-12Q26 0 20 12" fill="none" stroke="#08090B" strokeWidth="3.5" strokeLinecap="round" />
        <circle r="14" fill="#ECEEF0" />
        <text className="seat-text" textAnchor="middle" dy=".35em" fontSize="10.5" fill={DARK}>
          {ownerInitials}
        </text>
      </g>

      {seats.map((s, i) => {
        const p = SEATS[i];
        const r = i === 0 ? 14 : 12.5;
        const t = `translate(${p.x} ${p.y})`;

        if (s.kind === "closed") {
          if (mode === "owner") {
            return (
              <g
                key={i}
                className="seat"
                role="button"
                tabIndex={0}
                aria-label="Kapalı koltuk, açmak için dokun"
                transform={t}
                onClick={() => act(i)}
                onKeyDown={onKey(i)}
              >
                <circle
                  className="face"
                  r={r}
                  fill="rgba(255,255,255,.04)"
                  stroke="rgba(255,255,255,.45)"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <path d="M-4.5 0H4.5M0-4.5V4.5" stroke="rgba(255,255,255,.7)" strokeWidth="2" strokeLinecap="round" />
              </g>
            );
          }
          return (
            <g key={i} transform={t} aria-hidden="true">
              <circle r={r} fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.12)" strokeWidth="1" />
              <rect x="-4.5" y="-1" width="9" height="6.5" rx="1.5" fill="rgba(255,255,255,.35)" />
              <path d="M-2.5-1v-2a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
            </g>
          );
        }

        if (s.kind === "open") {
          return (
            <g
              key={i}
              className="seat"
              role="button"
              tabIndex={0}
              aria-label={mode === "owner" ? "Açık koltuk, kapatmak için dokun" : "Boş koltuk, almak için dokun"}
              transform={t}
              onClick={() => act(i)}
              onKeyDown={onKey(i)}
            >
              <circle className="ring" r={r} fill="none" stroke={ACCENT} strokeWidth="2" />
              <circle className="face" r={r} fill="rgba(255,107,26,.18)" stroke={ACCENT} strokeWidth="2" />
              <path d="M-4.5 0H4.5M0-4.5V4.5" stroke={ACCENT} strokeWidth="2.2" strokeLinecap="round" />
            </g>
          );
        }

        if (s.kind === "me") {
          return (
            <g
              key={i}
              className="seat"
              role="button"
              tabIndex={0}
              aria-label="Senin koltuğun, bırakmak için dokun"
              transform={t}
              onClick={() => act(i)}
              onKeyDown={onKey(i)}
            >
              <g className={popSeat === i ? "pop" : undefined}>
                <circle className="face" r={r} fill="#F2C230" />
                <text className="seat-text" textAnchor="middle" dy=".35em" fontSize={i === 0 ? 10 : 9} fill={DARK}>
                  Sen
                </text>
              </g>
            </g>
          );
        }

        return (
          <g key={i} transform={t}>
            <title>{s.name}</title>
            <circle r={r} fill={s.color} />
            <text className="seat-text" textAnchor="middle" dy=".35em" fontSize="9.5" fill={DARK}>
              {s.initials}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
