"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

export default function LoginPage() {
  const sp = useSearchParams();
  const errorParam = sp.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const errorMessage = useMemo(() => {
    if (!errorParam) return null;
    if (errorParam === "EMAIL_NOT_VERIFIED") return "Your email is not verified yet.";
    if (errorParam === "CredentialsSignin") return "Invalid email or password.";
    return "Sign-in failed. Try again.";
  }, [errorParam]);

  async function doSignIn(callbackUrl: string) {
    setNotice(null);
    setLoading(true);

    const r = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });

    setLoading(false);

    if (!r) {
      setNotice("Sign-in failed. Try again.");
      return;
    }

    if (r.error) {
      if (r.error.includes("EMAIL_NOT_VERIFIED")) {
        setNotice("Your email is not verified yet. Resend verification below.");
      } else {
        setNotice("Invalid email or password.");
      }
      return;
    }

    window.location.href = callbackUrl;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    await doSignIn("/chat");
  }

  async function resendVerification() {
    setNotice(null);

    const e = email.trim().toLowerCase();
    if (!e || !e.includes("@")) {
      setNotice("Enter your email above, then click resend.");
      return;
    }

    setResendLoading(true);
    try {
      const res = await fetch("/api/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: e }),
      });
      await res.json().catch(() => ({}));

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data?.error === "SMTP_NOT_CONFIGURED") {
          setNotice("Email sending is not configured yet. Ask the admin to set SMTP.");
          return;
        }
        if (data?.detail) {
          setNotice(`Resend failed: ${data.detail}`);
          return;
        }
        setNotice("Unable to send verification email right now. Try again.");
        return;
      }

      setNotice("If that email needs verification, a new link has been sent.");
    } catch {
      setNotice("Network error. Try again.");
    } finally {
      setResendLoading(false);
    }
  }

  const bannerText = notice ?? errorMessage;
  const isWarning = bannerText?.toLowerCase().includes("not verified");

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Login</h1>
          <Link className="text-sm text-zinc-400 underline underline-offset-4" href="/">
            Back to site
          </Link>
        </div>

        <input
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 outline-none"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          autoComplete="email"
          required
        />
        <input
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-4 py-3 outline-none"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        {bannerText && (
          <div
            className={[
              "rounded-xl border px-4 py-3 text-sm",
              isWarning
                ? "border-amber-900/40 bg-amber-950/30 text-amber-200"
                : "border-red-900/50 bg-red-950/30 text-red-200",
            ].join(" ")}
          >
            {bannerText}
          </div>
        )}

        <button
          className="w-full rounded-xl bg-zinc-200 text-zinc-950 py-3 font-semibold disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <button
          type="button"
          onClick={resendVerification}
          disabled={resendLoading}
          className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-3 text-sm text-zinc-300 hover:bg-zinc-900 disabled:opacity-50"
        >
          {resendLoading ? "Sending..." : "Resend verification email"}
        </button>

        <div className="text-center text-sm text-zinc-400">
          New here?{" "}
          <Link className="text-zinc-200 underline underline-offset-4" href="/register">
            Create an account
          </Link>
        </div>
        <div className="text-center text-sm text-zinc-500">
          <Link className="underline underline-offset-4" href="/forgot-password">
            Forgot password?
          </Link>
        </div>
      </form>
    </div>
  );
}
