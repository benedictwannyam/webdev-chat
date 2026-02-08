"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

export default function ResetPasswordPage() {
  const sp = useSearchParams();
  const token = sp.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    if (!token) {
      setMsg("Missing reset token.");
      return;
    }
    if (password.length < 8) {
      setMsg("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setMsg(data?.error ?? "Unable to reset password.");
        return;
      }

      setOk(true);
      setMsg("Password updated. You can now sign in.");
      setPassword("");
      setConfirm("");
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
        <h1 className="text-xl font-semibold">Reset password</h1>
        <p className="text-sm text-zinc-400">
          Enter a new password for your account.
        </p>

        <input
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 outline-none"
          placeholder="New password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
        <input
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 outline-none"
          placeholder="Confirm new password"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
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
          {loading ? "Saving..." : "Reset password"}
        </button>

        {ok && (
          <div className="text-center text-sm text-zinc-400">
            <Link className="text-zinc-200 underline underline-offset-4" href="/login">
              Go to login
            </Link>
          </div>
        )}

        {!ok && (
          <div className="text-center text-sm text-zinc-500">
            If your link expired, request a new one on the{" "}
            <Link className="text-zinc-200 underline underline-offset-4" href="/forgot-password">
              forgot password
            </Link>{" "}
            page.
          </div>
        )}
      </form>
    </div>
  );
}
