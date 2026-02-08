"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut } from "next-auth/react";

export default function VerifyRequiredPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function resend() {
    setMsg(null);
    const e = email.trim().toLowerCase();
    if (!e || !e.includes("@")) {
      setMsg("Enter the email you used to register, then click resend.");
      return;
    }

    setLoading(true);
    try {
      await fetch("/api/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: e }),
      });

      setMsg("If that email needs verification, a new link has been sent.");
    } catch {
      setMsg("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6 space-y-4">
        <div>
          <h1 className="text-xl font-semibold">Verify your email</h1>
          <p className="mt-2 text-sm text-zinc-400">
            You are signed in, but your email is not verified yet. Please verify to continue.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-sm text-zinc-300">Your email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none placeholder:text-zinc-600"
            placeholder="you@email.com"
            autoComplete="email"
          />
          <button
            type="button"
            onClick={resend}
            disabled={loading}
            className="w-full rounded-xl bg-zinc-200 py-3 font-semibold text-zinc-950 disabled:opacity-50"
          >
            {loading ? "Sending..." : "Resend verification email"}
          </button>
        </div>

        {msg && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-4 py-3 text-sm text-zinc-200">
            {msg}
          </div>
        )}

        <div className="flex gap-2">
          <Link
            href="/login"
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-center text-sm text-zinc-300 hover:bg-zinc-900"
          >
            Back to login
          </Link>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-300 hover:bg-zinc-900"
            type="button"
          >
            Sign out
          </button>
        </div>

        <div className="text-xs text-zinc-500 space-y-1">
          <div>Tip: check your Spam or Junk folder. Verification links expire in 24 hours.</div>
          <div>Wrong email? Sign out and register again with the correct address.</div>
        </div>
      </div>
    </div>
  );
}
