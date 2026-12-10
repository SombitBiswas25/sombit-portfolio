"use client";

import React from "react";

interface WorldMapBackdropProps {
  variant?: "book" | "intro";
  dimmed?: boolean;
}

// Convert real longitude/latitude to exact percentage matching ancient-world-map.svg projection
function toPct(lon: number, lat: number): { left: string; top: string } {
  const x = ((lon + 180) / 360) * 100;
  const y = (((90 - lat) / 172) * (860 / 900) + 12 / 900) * 100;
  return {
    left: `${x.toFixed(2)}%`,
    top: `${y.toFixed(2)}%`,
  };
}

interface CityGlowMarker {
  id: string;
  lon: number;
  lat: number;
  intensity: "high" | "medium" | "low";
  delay: string;
  duration: string;
  flicker?: boolean;
}

const CITY_MARKERS: CityGlowMarker[] = [
  // South Asia & Middle East
  { id: "kolkata", lon: 88.36, lat: 22.57, intensity: "high", delay: "0s", duration: "4.2s", flicker: true },
  { id: "delhi", lon: 77.21, lat: 28.61, intensity: "medium", delay: "0.9s", duration: "5.1s" },
  { id: "mumbai", lon: 72.88, lat: 19.07, intensity: "medium", delay: "1.5s", duration: "4.8s" },
  { id: "dubai", lon: 55.27, lat: 25.2, intensity: "medium", delay: "2.1s", duration: "5.4s" },
  { id: "samarkand", lon: 66.96, lat: 39.65, intensity: "low", delay: "0.4s", duration: "6.0s" },

  // Europe
  { id: "london", lon: -0.12, lat: 51.5, intensity: "high", delay: "0.7s", duration: "4.6s", flicker: true },
  { id: "paris", lon: 2.35, lat: 48.85, intensity: "medium", delay: "1.9s", duration: "5.2s" },
  { id: "rome", lon: 12.49, lat: 41.9, intensity: "high", delay: "1.2s", duration: "4.9s" },
  { id: "istanbul", lon: 28.98, lat: 41.01, intensity: "high", delay: "2.4s", duration: "4.4s", flicker: true },
  { id: "madrid", lon: -3.7, lat: 40.42, intensity: "low", delay: "0.3s", duration: "5.8s" },

  // Africa
  { id: "cairo", lon: 31.23, lat: 30.04, intensity: "high", delay: "1.6s", duration: "4.7s", flicker: true },
  { id: "marrakesh", lon: -7.98, lat: 31.63, intensity: "low", delay: "2.8s", duration: "6.2s" },
  { id: "nairobi", lon: 36.82, lat: -1.29, intensity: "low", delay: "1.1s", duration: "5.6s" },
  { id: "capetown", lon: 18.42, lat: -33.92, intensity: "medium", delay: "2.2s", duration: "5.3s" },

  // East & Southeast Asia
  { id: "beijing", lon: 116.4, lat: 39.9, intensity: "high", delay: "0.5s", duration: "4.5s" },
  { id: "tokyo", lon: 139.69, lat: 35.69, intensity: "high", delay: "1.8s", duration: "4.3s", flicker: true },
  { id: "singapore", lon: 103.82, lat: 1.35, intensity: "medium", delay: "2.6s", duration: "5.0s" },

  // Americas
  { id: "newyork", lon: -74.0, lat: 40.71, intensity: "high", delay: "0.8s", duration: "4.4s", flicker: true },
  { id: "sanfrancisco", lon: -122.42, lat: 37.77, intensity: "medium", delay: "2.0s", duration: "5.5s" },
  { id: "mexicocity", lon: -99.13, lat: 19.43, intensity: "medium", delay: "1.3s", duration: "5.1s" },
  { id: "rio", lon: -43.17, lat: -22.91, intensity: "high", delay: "2.5s", duration: "4.9s" },
  { id: "buenosaires", lon: -58.38, lat: -34.6, intensity: "low", delay: "0.6s", duration: "6.1s" },

  // Oceania
  { id: "sydney", lon: 151.21, lat: -33.87, intensity: "medium", delay: "1.4s", duration: "5.2s" },
  { id: "perth", lon: 115.86, lat: -31.95, intensity: "low", delay: "2.9s", duration: "5.9s" },
];

const GOLDEN_PARTICLES = [
  { id: 1, left: "9%", top: "22%", size: 2.5, delay: "0s", dur: "14s" },
  { id: 2, left: "18%", top: "71%", size: 2, delay: "1.8s", dur: "17s" },
  { id: 3, left: "29%", top: "16%", size: 2.5, delay: "3.2s", dur: "15s" },
  { id: 4, left: "42%", top: "82%", size: 2, delay: "0.9s", dur: "18s" },
  { id: 5, left: "57%", top: "14%", size: 2.2, delay: "2.5s", dur: "16s" },
  { id: 6, left: "69%", top: "78%", size: 2.5, delay: "1.1s", dur: "19s" },
  { id: 7, left: "81%", top: "26%", size: 2, delay: "3.8s", dur: "15s" },
  { id: 8, left: "90%", top: "64%", size: 2.5, delay: "2.0s", dur: "17s" },
  { id: 9, left: "14%", top: "48%", size: 1.8, delay: "4.2s", dur: "16s" },
  { id: 10, left: "86%", top: "44%", size: 2, delay: "0.6s", dur: "18s" },
];

export function WorldMapBackdrop({
  variant = "book",
  dimmed = false,
}: WorldMapBackdropProps) {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none bg-[#100D09]"
      aria-hidden="true"
    >
      {/* Layer 1: Deep Dark Historical Surface (#100D09 -> #21180F) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, #21180F 0%, #16110B 52%, #100D09 100%)",
        }}
      />

      {/* Layer 2 & 3 Combined Wrapper (exact 16:9 cover box so glowing cities stay locked to coastlines on all screens) */}
      <div className="absolute inset-0 flex items-center justify-center animate-map-drift overflow-hidden">
        <div className="relative w-[max(100vw,178vh)] h-[max(100vh,56.25vw)] shrink-0">
          {/* Layer 2: Engraved Antique World Map */}
          <img
            src="/textures/ancient-world-map.svg"
            alt=""
            className={`w-full h-full object-fill transition-opacity duration-700 ${
              variant === "intro" ? "opacity-90" : "opacity-85"
            }`}
          />

          {/* Subtle aged bronze surface sheen & weathered patina */}
          <div
            className="absolute inset-0 mix-blend-soft-light opacity-35"
            style={{
              background:
                "radial-gradient(circle at 28% 35%, rgba(217, 155, 67, 0.25) 0%, transparent 45%), radial-gradient(circle at 76% 62%, rgba(148, 112, 68, 0.28) 0%, transparent 48%)",
            }}
          />

          {/* Layer 3: Glowing Golden Geographical City Lights */}
          <div className="absolute inset-0">
            {CITY_MARKERS.map((city) => {
              const pos = toPct(city.lon, city.lat);
              const haloSize =
                city.intensity === "high"
                  ? "w-14 h-14 sm:w-20 sm:h-20"
                  : city.intensity === "medium"
                  ? "w-10 h-10 sm:w-14 sm:h-14"
                  : "w-7 h-7 sm:w-10 sm:h-10";
              const coreSize =
                city.intensity === "high"
                  ? "w-1.5 h-1.5 sm:w-2 sm:h-2"
                  : city.intensity === "medium"
                  ? "w-1.5 h-1.5"
                  : "w-1 h-1";

              return (
                <div
                  key={city.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: pos.left, top: pos.top }}
                >
                  {/* Soft Outer Golden Radial Glow */}
                  <span
                    className={`block rounded-full ${haloSize} ${
                      city.flicker
                        ? "animate-city-flicker"
                        : "animate-city-pulse"
                    }`}
                    style={{
                      animationDelay: city.delay,
                      animationDuration: city.duration,
                      background:
                        city.intensity === "high"
                          ? "radial-gradient(circle, rgba(255, 198, 107, 0.42) 0%, rgba(217, 155, 67, 0.18) 38%, transparent 72%)"
                          : "radial-gradient(circle, rgba(217, 155, 67, 0.34) 0%, rgba(148, 112, 68, 0.14) 42%, transparent 72%)",
                    }}
                  />
                  {/* Illuminated City Core Pinpoint */}
                  <span
                    className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${coreSize}`}
                    style={{
                      backgroundColor:
                        city.intensity === "high" ? "#FFC66B" : "#D99B43",
                      boxShadow:
                        city.intensity === "high"
                          ? "0 0 8px 2px rgba(255, 198, 107, 0.72)"
                          : "0 0 5px 1px rgba(217, 155, 67, 0.55)",
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Layer 4: Atmospheric Particles & Subtle Center Contrast Cushion Behind the Book */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: dimmed
            ? "radial-gradient(ellipse at 50% 50%, rgba(16, 13, 9, 0.72) 0%, rgba(16, 13, 9, 0.78) 65%, rgba(16, 13, 9, 0.92) 100%)"
            : "radial-gradient(ellipse at 50% 50%, rgba(16, 13, 9, 0.34) 0%, rgba(16, 13, 9, 0.22) 48%, rgba(16, 13, 9, 0.78) 100%)",
        }}
      />

      {/* Slowly Moving Golden Dust Motes */}
      {GOLDEN_PARTICLES.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full animate-float-glyph"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: "#FFC66B",
            opacity: 0.35,
            boxShadow: "0 0 6px rgba(217, 155, 67, 0.6)",
            animationDelay: p.delay,
            animationDuration: p.dur,
          }}
        />
      ))}
    </div>
  );
}
