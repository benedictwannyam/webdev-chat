"use client";

import { motion } from "framer-motion";

export default function Logo3D({ size = 44 }: { size?: number }) {
  return (
    <motion.div
      className="relative"
      style={{ width: size, height: size, perspective: 900 }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <motion.div
        className="absolute inset-0 rounded-2xl border border-white/15 bg-white/10 backdrop-blur"
        animate={{ rotateY: [0, 360], rotateX: [0, 18, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        style={{ transformStyle: "preserve-3d" }}
      />

      <motion.div
        className="absolute inset-0 grid place-items-center rounded-2xl bg-zinc-200 text-zinc-950 font-black"
        style={{ transform: "translateZ(14px)" }}
        animate={{ rotateY: [0, 360] }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
      >
        W
      </motion.div>

      <div className="pointer-events-none absolute -inset-3 rounded-3xl bg-white/10 blur-xl" />
    </motion.div>
  );
}
