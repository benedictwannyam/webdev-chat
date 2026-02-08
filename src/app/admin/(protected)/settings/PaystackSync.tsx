"use client";

import { useState } from "react";

export default function PaystackSync() {
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function sync() {
    setStatus(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/paystack/sync", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data?.error ?? "Sync failed.");
        return;
      }
      setStatus(`Synced ${data?.updated ?? 0} plan(s).`);
    } catch {
      setStatus("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <button
        onClick={sync}
        disabled={loading}
        className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900 disabled:opacity-50"
      >
        {loading ? "Syncing..." : "Sync Paystack plans"}
      </button>
      {status && <div className="text-sm text-zinc-400">{status}</div>}
    </div>
  );
}
