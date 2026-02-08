"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";

export default function AdminTopBar() {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-zinc-200 text-zinc-950 grid place-items-center font-black">
            A
          </div>
          <div>
            <div className="text-sm font-semibold">Admin</div>
            <div className="text-xs text-zinc-500">Control center</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
          >
            Back to site
          </Link>

          <a
            href="/api/admin/usage/export?days=30"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
          >
            Download CSV
          </a>

          <button
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            className="rounded-xl bg-zinc-200 px-3 py-2 text-sm font-semibold text-zinc-950"
            type="button"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
