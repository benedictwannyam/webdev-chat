"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function VerifyEmailPage() {
  const sp = useSearchParams();
  const token = sp.get("token");
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!token) {
      setState("error");
      setMsg("Missing token.");
      return;
    }

    (async () => {
      const res = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setState("ok");
        setMsg("Email verified successfully.");
      } else {
        setState("error");
        setMsg(data?.error ?? "Verification failed.");
      }
    })();
  }, [token]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
        <h1 className="text-xl font-semibold">Verify email</h1>
        <p className="mt-2 text-sm text-zinc-400">
          {state === "loading" ? "Verifying..." : msg}
        </p>

        {state !== "loading" && (
          <div className="mt-4 flex gap-2">
            <Link
              href="/login"
              className="rounded-xl bg-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-950"
            >
              Go to login
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
            >
              Create another account
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
