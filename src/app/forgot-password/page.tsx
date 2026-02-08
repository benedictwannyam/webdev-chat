"use client";

import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    const eaddr = email.trim().toLowerCase();
    if (!eaddr || !eaddr.includes("@")) {
      setMsg("Enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: eaddr }),
      });

      setMsg("If that email exists, a reset link has been sent.");
    } catch {
      setMsg("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-3"
      >
        <h1 className="text-xl font-semibold">Forgot password</h1>
        <p className="text-sm text-zinc-400">
          Enter your email and we will send a reset link.
        </p>

        <input
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 outline-none"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          autoComplete="email"
          required
        />

        {msg && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-4 py-3 text-sm text-zinc-200">
            {msg}
          </div>
        )}

        <button
          className="w-full rounded-xl bg-zinc-200 text-zinc-950 py-3 font-semibold disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Sending..." : "Send reset link"}
        </button>

        <div className="text-center text-sm text-zinc-400">
          Remembered your password?{" "}
          <Link className="text-zinc-200 underline underline-offset-4" href="/login">
            Sign in
          </Link>
        </div>
      </form>
    </div>
  );
}
