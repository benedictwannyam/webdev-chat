"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import TypewriterFeatures from "./TypewriterFeatures";
import Particles from "./Particles";
import TechOverlay from "./TechOverlay";
import MatrixRain from "./MatrixRain";
import HUDLines from "./HUDLines";
import HeroParallax from "./HeroParallax";
import Spotlight from "./Spotlight";
import Logo3D from "./Logo3D";

export default function LandingHero() {
  return (
    <section className="relative min-h-[92vh] overflow-hidden">
      {/* Fallback image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/landing/tech.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />

      <video
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/landing/tech.jpg"
      >
        <source src="/landing/tech.mp4" type="video/mp4" />
      </video>

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/65 to-zinc-950/95" />

      {/* Gradient sweep */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.20) 50%, rgba(255,255,255,0) 100%)",
          width: "140%",
          left: "-20%",
          animation: "gradient-sweep 7.5s ease-in-out infinite",
          mixBlendMode: "overlay",
        }}
      />

      <TechOverlay />
      <Particles count={42} />
      <MatrixRain count={16} />
      <HUDLines count={12} />
      <Spotlight />

      <div className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-white/10 blur-[120px]" />

      <header className="relative z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
          <div className="flex items-center gap-3">
            <Logo3D size={42} />
            <div>
              <div className="text-sm font-semibold tracking-wide">WEBDEV-CHAT</div>
              <div className="text-xs text-zinc-400">Web development only assistant</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-zinc-200 hover:bg-white/10"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-white"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      <div className="relative z-10">
        <div className="mx-auto max-w-6xl px-4 pt-14 pb-16">
          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-200">
                Built for web developers
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="mt-4 text-4xl font-extrabold tracking-tight md:text-6xl drop-shadow-[0_0_30px_rgba(255,255,255,0.35)]"
              >
                <span className="text-white">WEBDEV-CHAT</span>
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.6 }}
                className="mt-3 text-base text-zinc-200 md:text-lg"
              >
                <TypewriterFeatures />
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.6 }}
                className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-300 md:text-base"
              >
                A focused chat assistant that solves <span className="text-zinc-100 font-semibold">web development</span>{" "}
                problems only - HTML/CSS/JS, React/Next.js, Node, APIs, databases, deployment. Anything outside web dev is refused.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.24, duration: 0.6 }}
                className="mt-7 flex flex-wrap gap-3"
              >
                <Link
                  href="/register"
                  className="rounded-2xl bg-zinc-200 px-6 py-3 font-semibold text-zinc-950 hover:bg-white"
                >
                  Get started
                </Link>
                <Link
                  href="/login"
                  className="rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-zinc-200 hover:bg-white/10"
                >
                  I already have an account
                </Link>
              </motion.div>

              <div className="mt-7 grid grid-cols-2 gap-3 text-xs text-zinc-200/90 md:grid-cols-3">
                <Pill>Email verification</Pill>
                <Pill>Threads and history</Pill>
                <Pill>Code and copy</Pill>
                <Pill>Rate limiting</Pill>
                <Pill>Admin analytics</Pill>
                <Pill>WebDev-only guard</Pill>
              </div>
            </div>

            <HeroParallax strength={10}>
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.18, duration: 0.7, ease: "easeOut" }}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur"
              >
                <div className="text-sm font-semibold text-zinc-100">Example prompt</div>
                <div className="mt-3 rounded-2xl border border-white/10 bg-black/40 p-4 text-sm text-zinc-200">
                  "My Next.js API route returns 500 when I deploy on Vercel. Here is my code and logs..."
                </div>

                <div className="mt-5 grid gap-3">
                  <Stat title="Fast responses" desc="Streaming output like ChatGPT." />
                  <Stat title="WebDev strict mode" desc="No off-topic answers." />
                  <Stat title="Production-ready code" desc="Practical fixes and best practices." />
                </div>
              </motion.div>
            </HeroParallax>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-zinc-950 to-transparent" />
    </section>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 backdrop-blur">
      {children}
    </div>
  );
}

function Stat({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
      <div className="text-sm font-semibold text-zinc-100">{title}</div>
      <div className="mt-1 text-sm text-zinc-300">{desc}</div>
    </div>
  );
}
