"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

type Dot = {
  id: number;
  x: number;
  y: number;
  size: number;
  dur: number;
  delay: number;
  drift: number;
  opacity: number;
};

export default function Particles({ count = 36 }: { count?: number }) {
  const dots = useMemo<Dot[]>(() => {
    const arr: Dot[] = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 1 + Math.random() * 2.5,
        dur: 6 + Math.random() * 10,
        delay: Math.random() * 2,
        drift: 18 + Math.random() * 42,
        opacity: 0.18 + Math.random() * 0.38,
      });
    }
    return arr;
  }, [count]);

  return (
    <div className="pointer-events-none absolute inset-0">
      {dots.map((d) => (
        <motion.span
          key={d.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            width: d.size,
            height: d.size,
            opacity: d.opacity,
          }}
          animate={{
            y: [0, -d.drift, 0],
            opacity: [d.opacity, Math.min(0.9, d.opacity + 0.25), d.opacity],
          }}
          transition={{
            duration: d.dur,
            delay: d.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
