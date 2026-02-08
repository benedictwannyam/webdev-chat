"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setLoading(true);

    const r = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });

    setLoading(false);

    if (!r) return setNotice("Sign-in failed. Try again.");
    if (r.error) {
      if (r.error.includes("EMAIL_NOT_VERIFIED")) {
        setNotice("Email not verified. Verify your email before admin access.");
      } else {
        setNotice("Invalid email or password.");
      }
      return;
    }

    window.location.href = "/admin";
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-3"
      >
        <div>
          <h1 className="text-xl font-semibold">Admin login</h1>
          <p className="text-sm text-zinc-500">Restricted access.</p>
        </div>

        <input
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 outline-none"
          placeholder="Admin email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <input
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 outline-none"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />

        {notice && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-4 py-3 text-sm text-zinc-200">
            {notice}
          </div>
        )}

        <button
          disabled={loading}
          className="w-full rounded-xl bg-zinc-200 text-zinc-950 py-3 font-semibold disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <div className="flex items-center justify-between text-xs text-zinc-500">
          <Link className="underline underline-offset-4" href="/login">
            User login
          </Link>
          <Link className="underline underline-offset-4" href="/">
            Back to site
          </Link>
        </div>
      </form>
    </div>
  );
}
