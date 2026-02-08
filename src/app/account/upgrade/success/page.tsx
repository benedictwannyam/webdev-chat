"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function UpgradeSuccessPage() {
  const sp = useSearchParams();
  const reference = sp.get("reference");
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [message, setMessage] = useState("Verifying payment...");

  useEffect(() => {
    if (!reference) {
      setStatus("error");
      setMessage("Missing payment reference.");
      return;
    }

    (async () => {
      try {
        const res = await fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`);
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.ok) {
          setStatus("ok");
          setMessage("Payment verified. Your plan is now active.");
        } else {
          setStatus("error");
          setMessage(data?.error ?? "Verification failed.");
        }
      } catch {
        setStatus("error");
        setMessage("Network error while verifying payment.");
      }
    })();
  }, [reference]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
        <h1 className="text-xl font-semibold">Upgrade status</h1>
        <p className="mt-2 text-sm text-zinc-400">{message}</p>

        <div className="mt-6 flex gap-2">
          <Link
            href="/chat"
            className="flex-1 rounded-xl bg-zinc-200 px-4 py-2 text-center text-sm font-semibold text-zinc-950"
          >
            Go to chat
          </Link>
          <Link
            href="/account/upgrade"
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-center text-sm text-zinc-300 hover:bg-zinc-900"
          >
            Back to plans
          </Link>
        </div>

        {status === "error" ? (
          <div className="mt-4 text-xs text-zinc-500">
            If you were charged but still see FREE, refresh later or contact support.
          </div>
        ) : null}
      </div>
    </div>
  );
}
