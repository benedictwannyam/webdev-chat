"use client";

import { useMemo } from "react";

type Drop = {
  id: number;
  left: number;
  delay: number;
  dur: number;
  size: number;
  text: string;
  opacity: number;
};

function makeBinary(len: number) {
  let s = "";
  for (let i = 0; i < len; i++) s += Math.random() > 0.5 ? "1" : "0";
  return s;
}

export default function MatrixRain({ count = 18 }: { count?: number }) {
  const drops = useMemo<Drop[]>(() => {
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2.5,
      dur: 4 + Math.random() * 6,
      size: 10 + Math.random() * 10,
      text: makeBinary(18 + Math.floor(Math.random() * 18)),
      opacity: 0.12 + Math.random() * 0.18,
    }));
  }, [count]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {drops.map((d) => (
        <div
          key={d.id}
          className="absolute top-[-30%] select-none whitespace-pre leading-5"
          style={{
            left: `${d.left}%`,
            fontSize: `${d.size}px`,
            opacity: d.opacity,
            animation: `matrix-fall ${d.dur}s ease-in-out ${d.delay}s infinite`,
            color: "rgba(255,255,255,0.55)",
            textShadow: "0 0 12px rgba(255,255,255,0.08)",
            writingMode: "vertical-rl",
          }}
        >
          {d.text}
        </div>
      ))}
    </div>
  );
}
