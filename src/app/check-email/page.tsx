"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function CheckEmailPage() {
  const sp = useSearchParams();
  const email = sp.get("email");

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6 space-y-4">
        <div>
          <h1 className="text-xl font-semibold">Check your email</h1>
          <p className="mt-2 text-sm text-zinc-400">
            We sent a verification link{email ? " to " : ""}
            {email ? <span className="text-zinc-200">{email}</span> : ""}.
            Open it to verify your account before logging in.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-4 py-3 text-sm text-zinc-200">
          <ul className="list-disc pl-5 space-y-1">
            <li>Check your Spam/Junk folder.</li>
            <li>Verification links expire in 24 hours.</li>
            <li>If you did not receive it, you can resend from the login page.</li>
          </ul>
        </div>

        <div className="flex gap-2">
          <Link
            href="/login"
            className="flex-1 rounded-xl bg-zinc-200 px-4 py-3 text-center text-sm font-semibold text-zinc-950"
          >
            Go to login
          </Link>
          <Link
            href="/verify-required"
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-center text-sm text-zinc-300 hover:bg-zinc-900"
          >
            Resend link
          </Link>
        </div>

        <div className="text-xs text-zinc-500">
          Tip: If you typed the wrong email during signup, create a new account with the correct email.
        </div>
      </div>
    </div>
  );
}
