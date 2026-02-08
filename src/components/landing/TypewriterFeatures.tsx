"use client";

import { useEffect, useMemo, useState } from "react";

export default function TypewriterFeatures() {
  const features = useMemo(
    () => [
      "Solves HTML, CSS, and JavaScript issues.",
      "Explains React and Next.js errors clearly.",
      "Fixes Node.js and Express API bugs.",
      "Helps with Prisma and PostgreSQL queries.",
      "Guides deployment on Vercel and Docker.",
      "Generates clean UI components with Tailwind.",
      "Refactors code and improves performance.",
      "Creates secure auth flows and best practices.",
    ],
    []
  );

  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = features[i % features.length];
    const typingSpeed = deleting ? 22 : 38;
    const pauseAfterTyped = 900;

    const tick = () => {
      if (!deleting) {
        const next = current.slice(0, text.length + 1);
        setText(next);

        if (next === current) {
          setTimeout(() => setDeleting(true), pauseAfterTyped);
        }
      } else {
        const next = current.slice(0, Math.max(0, text.length - 1));
        setText(next);

        if (next.length === 0) {
          setDeleting(false);
          setI((x) => (x + 1) % features.length);
        }
      }
    };

    const t = setTimeout(tick, typingSpeed);
    return () => clearTimeout(t);
  }, [text, deleting, i, features]);

  return (
    <div className="flex items-center gap-2">
      <span className="text-zinc-300">-&gt;</span>
      <span className="font-semibold text-white">{text}</span>
      <span className="h-5 w-[2px] animate-pulse bg-zinc-200/90" />
    </div>
  );
}
