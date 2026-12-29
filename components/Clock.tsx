"use client";

import { useEffect, useState } from "react";
import { minutesNowTR, toMinutes } from "@/lib/day";
import { SHIFT_END, SHUTTLE_AT } from "@/lib/options";

function label(): string {
  const now = minutesNowTR();
  const end = toMinutes(SHIFT_END);
  const bus = toMinutes(SHUTTLE_AT);
  if (now < end) {
    const d = end - now;
    const h = Math.floor(d / 60);
    const m = d % 60;
    return `Mesainin bitmesine ${h ? `${h} sa ` : ""}${m} dk`;
  }
  if (now < bus) return `Servis ${SHUTTLE_AT}'te, ${bus - now} dk kaldı`;
  return "Bugünlük bitti, yarın erken davran";
}

export default function Clock() {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    setText(label());
    const id = setInterval(() => setText(label()), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="clock">
      <svg className="clock-dot" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FF6B1A" strokeWidth="2" />
        <path d="M12 7v5l3.5 2" stroke="#FF6B1A" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
      <span>{text ?? "\u00a0"}</span>
    </div>
  );
}
