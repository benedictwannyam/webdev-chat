"use client";

import { useMemo } from "react";

type Line = {
  id: number;
  x: number;
  y: number;
  w: number;
  delay: number;
  dur: number;
  opacity: number;
};

export default function HUDLines({ count = 10 }: { count?: number }) {
  const lines = useMemo<Line[]>(() => {
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      w: 80 + Math.random() * 220,
      delay: Math.random() * 1.8,
      dur: 4 + Math.random() * 6,
      opacity: 0.14 + Math.random() * 0.14,
    }));
  }, [count]);

  return (
    <div className="pointer-events-none absolute inset-0">
      {lines.map((l) => (
        <div
          key={l.id}
          className="absolute h-[1px] rounded-full"
          style={{
            left: `${l.x}%`,
            top: `${l.y}%`,
            width: `${l.w}px`,
            background:
              "linear-gradient(to right, rgba(255,255,255,0), rgba(255,255,255,0.55), rgba(255,255,255,0))",
            opacity: l.opacity,
            animation: `hud-float ${l.dur}s ease-in-out ${l.delay}s infinite`,
            filter: "blur(0.2px)",
          }}
        />
      ))}
    </div>
  );
}
