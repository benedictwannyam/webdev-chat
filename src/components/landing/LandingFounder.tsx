"use client";

import { useEffect, useState } from "react";

export default function LandingFounder() {
  const [preview, setPreview] = useState<string | null>(null);
  const [currentSrc, setCurrentSrc] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/founder-photo")
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.src) setCurrentSrc(data.src);
      })
      .catch(() => {});

    fetch("/api/admin/access", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (active) setIsAdmin(Boolean(data?.isAdmin));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  async function onPick(file?: File | null) {
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return localUrl;
    });
    setStatus("Uploading...");

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch("/api/admin/founder-photo", {
        method: "POST",
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data?.error ?? "Upload failed.");
        return;
      }
      setStatus("Uploaded.");
      setCurrentSrc(data?.src ?? null);
      setPreview(null);
    } catch {
      setStatus("Network error.");
    }
  }

  const displaySrc = preview ?? currentSrc;

  return (
    <section className="bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-[28px] border border-zinc-800 bg-zinc-900/30 p-6 md:p-10">
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div>
              <h3 className="text-2xl font-bold md:text-3xl">Founder</h3>
              <div className="mt-3 text-lg font-semibold text-zinc-100">Benedict Wannyam</div>
              <div className="text-sm text-zinc-400">CEO CrownTech Solutions Aliade</div>

              {isAdmin && (
                <div className="mt-6 space-y-3">
                  <div className="text-sm font-semibold text-zinc-100">Founder picture</div>

                  <label className="block">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => onPick(e.target.files?.[0])}
                    />
                    <span className="inline-flex cursor-pointer items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 px-5 py-3 text-sm text-zinc-200 hover:bg-zinc-900">
                      Upload picture
                    </span>
                  </label>

                  <div className="text-xs text-zinc-500">
                    Supported: JPG/PNG/WebP - Saved locally in the workspace
                  </div>

                  {status && <div className="text-xs text-zinc-400">{status}</div>}
                </div>
              )}
            </div>

            <div className="flex justify-center md:justify-end">
              <div className="relative h-56 w-56 overflow-hidden rounded-[28px] border border-zinc-800 bg-zinc-950">
                {displaySrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={displaySrc} alt="Founder" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center p-6 text-center">
                    <div>
                      <div className="text-sm font-semibold text-zinc-100">No image yet</div>
                      <div className="mt-2 text-xs text-zinc-500">
                        Upload a founder photo to preview here.
                      </div>
                    </div>
                  </div>
                )}

                <div className="pointer-events-none absolute -bottom-16 left-1/2 h-32 w-32 -translate-x-1/2 rounded-full bg-white/10 blur-[70px]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
