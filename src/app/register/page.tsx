"use client";

import Link from "next/link";
import { useState } from "react";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function validate() {
    const e = email.trim().toLowerCase();
    if (!e || !e.includes("@")) return "Enter a valid email address.";
    if (password.length < 8) return "Password must be at least 8 characters.";
    return null;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.error ?? "Failed to create account.");
        setLoading(false);
        return;
      }

      const e = email.trim().toLowerCase();
      window.location.href = `/check-email?email=${encodeURIComponent(e)}`;
      return;
    } catch {
      setError("Network error. Try again.");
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
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Create account</h1>
          <Link className="text-sm text-zinc-400 underline underline-offset-4" href="/">
            Back to site
          </Link>
        </div>

        <input
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3"
          placeholder="Full name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
        />
        <input
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          autoComplete="email"
          required
        />
        <input
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3"
          placeholder="Password (8+ characters)"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
        />

        {(error || success) && (
          <div
            className={[
              "rounded-xl border px-4 py-3 text-sm",
              error
                ? "border-red-900/50 bg-red-950/30 text-red-200"
                : "border-emerald-900/50 bg-emerald-950/30 text-emerald-200",
            ].join(" ")}
          >
            {error ?? success}
          </div>
        )}
        {success && (
          <div className="flex gap-2">
            <a
              href="/login"
              className="w-full rounded-xl bg-zinc-200 py-3 text-center font-semibold text-zinc-950"
            >
              Go to login
            </a>
          </div>
        )}

        <button
          disabled={loading}
          className="w-full rounded-xl bg-zinc-200 text-zinc-950 py-3 font-medium disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create account"}
        </button>

        <div className="text-center text-sm text-zinc-400">
          Already have an account?{" "}
          <Link className="text-zinc-200 underline underline-offset-4" href="/login">
            Sign in
          </Link>
        </div>

        <div className="text-center text-xs text-zinc-500">
          You will need to verify your email before you can log in.
        </div>
      </form>
    </div>
  );
}
