"use client";

import React from "react";

const FLOATING_GLYPHS = [
  { id: 1, glyph: "</>", left: "8%", top: "24%", dur: "18s", delay: "0s" },
  { id: 2, glyph: "01", left: "16%", top: "74%", dur: "22s", delay: "2s" },
  { id: 3, glyph: "{ }", left: "85%", top: "22%", dur: "20s", delay: "1s" },
  { id: 4, glyph: "λ", left: "90%", top: "68%", dur: "24s", delay: "3.5s" },
  { id: 5, glyph: "101", left: "12%", top: "48%", dur: "19s", delay: "4s" },
  { id: 6, glyph: "Σ", left: "80%", top: "82%", dur: "21s", delay: "2.5s" },
  { id: 7, glyph: "::", left: "26%", top: "14%", dur: "23s", delay: "5s" },
  { id: 8, glyph: "=>", left: "72%", top: "14%", dur: "17s", delay: "1.5s" },
];

const MOTES = [
  { id: 1, left: "11%", top: "20%", size: 2.5, delay: "0s", dur: "14s" },
  { id: 2, left: "24%", top: "72%", size: 3, delay: "2s", dur: "18s" },
  { id: 3, left: "38%", top: "18%", size: 2, delay: "4s", dur: "16s" },
  { id: 4, left: "58%", top: "12%", size: 2.5, delay: "1s", dur: "15s" },
  { id: 5, left: "68%", top: "78%", size: 2, delay: "3s", dur: "19s" },
  { id: 6, left: "84%", top: "30%", size: 3, delay: "5s", dur: "17s" },
  { id: 7, left: "91%", top: "74%", size: 2, delay: "2.5s", dur: "15s" },
  { id: 8, left: "7%", top: "58%", size: 2.5, delay: "3.5s", dur: "20s" },
  { id: 9, left: "47%", top: "86%", size: 2, delay: "1.5s", dur: "16s" },
  { id: 10, left: "75%", top: "48%", size: 2, delay: "4.5s", dur: "18s" },
];

export function HistoricalTechBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      {/* Subtle breathing candlelight warmth behind the book */}
      <div
        className="absolute inset-0 animate-candle-breathe"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(168, 138, 80, 0.16) 0%, rgba(111, 81, 56, 0.08) 38%, transparent 70%)",
        }}
      />

      {/* Inlaid Antique Brass / Gold Circuitry & Da Vinci Astrolabe Schematics */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-[0.22]"
        fill="none"
      >
        <defs>
          <radialGradient id="brassFade" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#E6D6B8" stopOpacity="0.9" />
            <stop offset="65%" stopColor="#A88A50" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#6F5138" stopOpacity="0.08" />
          </radialGradient>
        </defs>

        {/* Left & Right Inlaid Brass Circuit Conduits */}
        <g stroke="#A88A50" strokeWidth="1" strokeOpacity="0.45">
          {/* Left upper trace */}
          <path d="M 40 160 H 210 L 265 215 H 410 L 460 265" />
          <path d="M 0 230 H 150 L 195 275 H 350" />
          <path d="M 90 740 H 235 L 295 680 H 440" />
          <path d="M 20 640 H 170 L 220 590 H 360" />

          {/* Right upper & lower traces */}
          <path d="M 1400 175 H 1220 L 1165 230 H 1015 L 970 275" />
          <path d="M 1440 260 H 1275 L 1225 310 H 1070" />
          <path d="M 1360 725 H 1200 L 1140 665 H 990" />
          <path d="M 1420 620 H 1265 L 1215 570 H 1065" />
        </g>

        {/* Animated Golden Data Pulses flowing along the brass conduits */}
        <g
          stroke="#E6D6B8"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="24 220"
          className="animate-brass-pulse"
        >
          <path d="M 40 160 H 210 L 265 215 H 410 L 460 265" />
          <path d="M 90 740 H 235 L 295 680 H 440" />
          <path d="M 1400 175 H 1220 L 1165 230 H 1015 L 970 275" />
          <path d="M 1360 725 H 1200 L 1140 665 H 990" />
        </g>

        {/* Terminal Solder Nodes on Desk Inlay */}
        <g fill="#A88A50" fillOpacity="0.6" stroke="#292018" strokeWidth="1">
          <circle cx="210" cy="160" r="3.5" />
          <circle cx="460" cy="265" r="4" />
          <circle cx="350" cy="275" r="3" />
          <circle cx="440" cy="680" r="4" />
          <circle cx="1220" cy="175" r="3.5" />
          <circle cx="970" cy="275" r="4" />
          <circle cx="1070" cy="310" r="3" />
          <circle cx="990" cy="665" r="4" />
        </g>

        {/* Top-Left Slowly Rotating Astrolabe / Clockwork Gear */}
        <g
          transform="translate(155, 165)"
          className="origin-center animate-spin-slow-cw"
          style={{ transformBox: "fill-box" }}
        >
          <circle cx="0" cy="0" r="108" stroke="url(#brassFade)" strokeWidth="1.2" strokeDasharray="6 4" />
          <circle cx="0" cy="0" r="84" stroke="#A88A50" strokeWidth="0.9" strokeOpacity="0.55" />
          <circle cx="0" cy="0" r="52" stroke="#8B6B47" strokeWidth="1.1" strokeDasharray="3 3" />
          <circle cx="0" cy="0" r="16" stroke="#A88A50" strokeWidth="1.4" />
          <path
            d="M0 -116 V -98 M0 98 V 116 M-116 0 H -98 M98 0 H 116 M-82 -82 L -69 -69 M69 69 L 82 82 M82 -82 L 69 -69 M-69 69 L -82 82"
            stroke="#A88A50"
            strokeWidth="1.8"
            strokeOpacity="0.6"
          />
          <text
            x="0"
            y="-90"
            textAnchor="middle"
            fill="#A88A50"
            fontSize="9"
            fontFamily="Georgia, serif"
            letterSpacing="2"
          >
            01 · I · 10
          </text>
        </g>

        {/* Bottom-Right Counter-Rotating Engineering Compass & Gear */}
        <g
          transform="translate(1285, 735)"
          className="origin-center animate-spin-slow-ccw"
          style={{ transformBox: "fill-box" }}
        >
          <circle cx="0" cy="0" r="126" stroke="url(#brassFade)" strokeWidth="1.1" />
          <circle cx="0" cy="0" r="98" stroke="#A88A50" strokeWidth="1" strokeDasharray="8 5" strokeOpacity="0.55" />
          <circle cx="0" cy="0" r="64" stroke="#8B6B47" strokeWidth="1.2" />
          <polygon
            points="0,-58 12,-12 58,0 12,12 0,58 -12,12 -58,0 -12,-12"
            stroke="#A88A50"
            strokeWidth="1"
            strokeOpacity="0.5"
            fill="none"
          />
          <path
            d="M0 -134 V -116 M0 116 V 134 M-134 0 H -116 M116 0 H 134 M-95 -95 L -82 -82 M82 82 L 95 95 M95 -95 L 82 -82 M-82 82 L -95 95"
            stroke="#A88A50"
            strokeWidth="2"
            strokeOpacity="0.55"
          />
        </g>

        {/* Central Subtle Halo Ring Framing the Tome */}
        <g
          transform="translate(720, 450)"
          className="origin-center animate-spin-ultra-slow"
          style={{ transformBox: "fill-box" }}
        >
          <circle
            cx="0"
            cy="0"
            r="355"
            stroke="#A88A50"
            strokeWidth="0.9"
            strokeDasharray="4 10"
            strokeOpacity="0.32"
          />
          <circle
            cx="0"
            cy="0"
            r="380"
            stroke="#8B6B47"
            strokeWidth="0.7"
            strokeDasharray="2 14"
            strokeOpacity="0.25"
          />
        </g>
      </svg>

      {/* Faint Floating Historical-Tech Ink Glyphs */}
      {FLOATING_GLYPHS.map((item) => (
        <span
          key={item.id}
          className="absolute font-chapter text-xs sm:text-sm tracking-widest text-antique-gold/25 animate-float-glyph"
          style={{
            left: item.left,
            top: item.top,
            animationDuration: item.dur,
            animationDelay: item.delay,
          }}
        >
          {item.glyph}
        </span>
      ))}

      {/* Warm Library Dust Motes */}
      {MOTES.map((mote) => (
        <span
          key={mote.id}
          className="absolute rounded-full bg-vintage-cream/25 blur-[0.5px] animate-pulse"
          style={{
            left: mote.left,
            top: mote.top,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            animationDelay: mote.delay,
            animationDuration: mote.dur,
          }}
        />
      ))}
    </div>
  );
}
