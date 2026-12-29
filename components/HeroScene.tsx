// Mesai bitimi, alacakaranlık: ufukta fabrika silueti, fırın parıltısı, kapıdan çıkan bir araba.
// Gökyüzü rengi CSS'te (.hero); bu SVG şeffaf, sadece siluet ve detaylar.
const SIL = "#10152A";
const LIT = "#FFC46B";

export default function HeroScene() {
  return (
    <svg className="hero-scene" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <radialGradient id="furnaceGlow" cx="0.64" cy="1" r="0.42">
          <stop offset="0" stopColor="#FF8A3D" stopOpacity=".55" />
          <stop offset="1" stopColor="#FF8A3D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFE9B0" stopOpacity=".55" />
          <stop offset="1" stopColor="#FFE9B0" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* yıldızlar */}
      <g fill="#fff" opacity=".55">
        <circle cx="30" cy="18" r="1" />
        <circle cx="92" cy="38" r=".8" />
        <circle cx="168" cy="12" r="1.1" />
        <circle cx="236" cy="30" r=".8" />
        <circle cx="312" cy="16" r="1" />
        <circle cx="376" cy="44" r=".9" />
      </g>

      <rect width="400" height="200" fill="url(#furnaceGlow)" />

      {/* uzak tepeler */}
      <path d="M0 150Q60 126 124 140T246 132T400 138V200H0Z" fill="#2A2C4E" opacity=".75" />

      {/* baca dumanları */}
      <g className="smoke" fill="#fff">
        <ellipse cx="334" cy="62" rx="9" ry="5" opacity=".08" />
        <ellipse cx="342" cy="50" rx="12" ry="6" opacity=".06" />
        <ellipse cx="349" cy="80" rx="7" ry="4" opacity=".07" />
        <ellipse cx="204" cy="88" rx="8" ry="4" opacity=".07" />
        <ellipse cx="212" cy="77" rx="11" ry="5" opacity=".05" />
      </g>

      <g fill={SIL}>
        {/* bacalar */}
        <rect x="330" y="70" width="8" height="130" />
        <rect x="346" y="88" width="6" height="112" />
        <rect x="200" y="96" width="6" height="104" />

        {/* yüksek fırın ve sobalar */}
        <path d="M236 200V122l7-15h14l7 15v78Z" />
        <rect x="245" y="82" width="10" height="26" />
        <rect x="241" y="78" width="18" height="5" />
        <path d="M282 200v-46a7 7 0 0 1 14 0v46Zm16 0v-46a7 7 0 0 1 14 0v46Zm16 0v-46a7 7 0 0 1 14 0v46Z" />

        {/* sol hangar (testere dişi çatı) */}
        <path d="M0 200V152l14-10v10l14-10v10l14-10v10l14-10v10l14-10v10l14-10v10l14-10v10l12-8v8h0V200Z" />

        {/* orta hangar ve vinç */}
        <rect x="110" y="166" width="126" height="34" />
        <rect x="300" y="162" width="100" height="38" />
      </g>

      <path d="M257 112C272 98 286 100 290 146" fill="none" stroke={SIL} strokeWidth="4" />
      <path d="M128 166V130H196V166M150 130v14" fill="none" stroke={SIL} strokeWidth="3" />

      {/* yanan pencereler */}
      <g fill={LIT} opacity=".9">
        <rect x="12" y="170" width="6" height="4" />
        <rect x="30" y="170" width="6" height="4" />
        <rect x="58" y="170" width="6" height="4" />
        <rect x="86" y="178" width="6" height="4" />
        <rect x="124" y="176" width="8" height="4" />
        <rect x="146" y="176" width="8" height="4" />
        <rect x="190" y="176" width="8" height="4" />
        <rect x="314" y="172" width="6" height="4" />
        <rect x="336" y="172" width="6" height="4" />
        <rect x="372" y="172" width="6" height="4" />
      </g>

      {/* fırın ağzı parıltısı */}
      <rect x="244" y="178" width="12" height="10" rx="2" fill="#FF8A3D" opacity=".9" />

      {/* yol ve çıkan araba */}
      <rect y="192" width="400" height="8" fill="#0B0F1E" />
      <path d="M0 196h400" stroke="#F2C230" strokeWidth="1" strokeDasharray="8 8" opacity=".6" />
      <path d="M86 186l52-8v16z" fill="url(#beam)" />
      <path d="M58 192v-5c0-2 1-3 3-3h5l4-4h10l5 4h3c2 0 3 1 3 3v5Z" fill="#05070F" />
      <rect x="84" y="185" width="3" height="2" rx="1" fill="#FFE9B0" />
    </svg>
  );
}
