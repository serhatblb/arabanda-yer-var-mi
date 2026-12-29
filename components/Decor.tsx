// Kenarlarda soluk, tek çizgi ikonlar. Sadece süs, ekran okuyuculardan gizli.
const S = { fill: "none", stroke: "#8A94A3", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export default function Decor() {
  return (
    <div className="decor" aria-hidden="true">
      {/* baret */}
      <div className="float helmet" style={{ left: "4%", top: "40%", ["--r" as string]: "-10deg" }}>
        <svg viewBox="0 0 64 64">
          <path {...S} d="M12 40a20 20 0 0 1 40 0" />
          <path {...S} d="M6 40h52v6H6zM27 21v19M37 21v19M27 21h10" />
        </svg>
      </div>
      {/* araba anahtarı */}
      <div className="float" style={{ right: "5%", top: "46%", ["--r" as string]: "16deg" }}>
        <svg viewBox="0 0 64 64">
          <circle {...S} cx="20" cy="22" r="11" />
          <circle {...S} cx="20" cy="22" r="3" />
          <path {...S} d="M28 30l24 24M43 45l5-5M48 50l5-5" />
        </svg>
      </div>
      {/* trafik konisi */}
      <div className="float" style={{ left: "5%", top: "62%", ["--r" as string]: "6deg" }}>
        <svg viewBox="0 0 64 64">
          <path {...S} d="M27 10h10l12 42H15zM21 28h22M18 40h28M8 52h48" />
        </svg>
      </div>
      {/* 18:15 saati */}
      <div className="float" style={{ right: "6%", top: "68%", ["--r" as string]: "-4deg" }}>
        <svg viewBox="0 0 64 64">
          <circle {...S} cx="32" cy="32" r="22" />
          <path {...S} d="M32 32l-1.5 12M32 32h14" />
        </svg>
      </div>
      {/* ince belli çay bardağı */}
      <div className="float" style={{ left: "5%", top: "80%", ["--r" as string]: "-4deg" }}>
        <svg viewBox="0 0 64 64">
          <path {...S} d="M21 10h22c0 10-7 13-7 22s7 12 7 20H21c0-8 7-11 7-20s-7-12-7-22z" />
          <path {...S} d="M12 56h40" />
        </svg>
      </div>
      {/* ray profili */}
      <div className="float" style={{ right: "4%", top: "84%", ["--r" as string]: "10deg" }}>
        <svg viewBox="0 0 64 64">
          <path {...S} d="M22 8h20v9h-6v24c0 3 3 6 8 7h10v8H10v-8h10c5-1 8-4 8-7V17h-6z" />
        </svg>
      </div>
    </div>
  );
}
