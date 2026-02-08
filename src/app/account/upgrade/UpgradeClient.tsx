"use client";

import { useState } from "react";

type PlanKey = "FREE" | "PLUS" | "PRO";

type PlanCard = {
  key: PlanKey;
  name: string;
  price: string;
  note?: string | null;
  features: string[];
  highlight?: boolean;
  paystackPlanCode?: string | null;
};

const ORDER: PlanKey[] = ["FREE", "PLUS", "PRO"];

export default function UpgradeClient({
  currentPlan,
  plans,
  subscription,
}: {
  currentPlan: PlanKey;
  plans: PlanCard[];
  subscription?: { status: string | null; code: string | null; expiresAt?: string | null };
}) {
  const [activePlan, setActivePlan] = useState<PlanKey>(currentPlan);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState<PlanKey | null>(null);
  const [canceling, setCanceling] = useState(false);

  const currentIndex = ORDER.indexOf(activePlan);

  async function upgrade(plan: PlanKey) {
    setStatus(null);
    setLoading(plan);
    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data?.error ?? "Upgrade failed.");
        return;
      }
      if (data?.authorization_url) {
        window.location.href = data.authorization_url;
        return;
      }
      setStatus("Could not start checkout.");
    } catch {
      setStatus("Network error.");
    } finally {
      setLoading(null);
    }
  }

  async function upgradeOneTime(plan: PlanKey) {
    setStatus(null);
    setLoading(plan);
    try {
      const res = await fetch("/api/paystack/initialize-one-time", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data?.error ?? "Checkout failed.");
        return;
      }
      if (data?.authorization_url) {
        window.location.href = data.authorization_url;
        return;
      }
      setStatus("Could not start bank transfer checkout.");
    } catch {
      setStatus("Network error.");
    } finally {
      setLoading(null);
    }
  }

  async function cancelSubscription() {
    setStatus(null);
    setCanceling(true);
    try {
      const res = await fetch("/api/paystack/cancel", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data?.error ?? "Cancel failed.");
        return;
      }
      setActivePlan("FREE");
      setStatus("Subscription canceled. You are now on FREE.");
    } catch {
      setStatus("Network error.");
    } finally {
      setCanceling(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5 text-sm text-zinc-400">
        You are currently on <span className="text-zinc-100 font-semibold">{activePlan}</span>.
        Subscriptions renew monthly. Billing is handled by Paystack.
      </div>

      {status && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 px-4 py-3 text-sm text-zinc-200">
          {status}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const planIndex = ORDER.indexOf(plan.key);
          const isCurrent = plan.key === activePlan;
          const canUpgrade = planIndex > currentIndex;
          const isLower = planIndex < currentIndex;
          const needsPaystack = plan.key !== "FREE";
          const paystackReady = Boolean(plan.paystackPlanCode);
          const oneTimeReady = Boolean(plan.price);

          return (
            <div
              key={plan.key}
              className={[
                "rounded-[26px] border p-6",
                plan.highlight
                  ? "border-white/20 bg-zinc-950/70 shadow-xl"
                  : "border-zinc-800 bg-zinc-950/40",
              ].join(" ")}
            >
              <div className="flex items-center justify-between">
                <div className="text-lg font-semibold text-zinc-100">{plan.name}</div>
                {isCurrent ? (
                  <span className="rounded-full border border-zinc-700 bg-zinc-900/40 px-2 py-0.5 text-xs text-zinc-300">
                    Current
                  </span>
                ) : null}
              </div>
              <div className="mt-2 text-3xl font-extrabold text-white">{plan.price}</div>
              {plan.note ? <div className="mt-1 text-sm text-zinc-400">{plan.note}</div> : null}

              <ul className="mt-5 space-y-2 text-sm text-zinc-300">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="mt-1 inline-block h-2 w-2 rounded-full bg-zinc-200" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-2">
                {isCurrent ? (
                  <button
                    disabled
                    className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-5 py-3 text-sm text-zinc-400"
                  >
                    Current plan
                  </button>
                ) : isLower ? (
                  <button
                    disabled
                    className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-5 py-3 text-sm text-zinc-500"
                  >
                    Downgrade not available
                  </button>
                ) : needsPaystack && !paystackReady ? (
                  <button
                    disabled
                    className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-5 py-3 text-sm text-zinc-500"
                  >
                    Card not configured
                  </button>
                ) : (
                  <button
                    onClick={() => upgrade(plan.key)}
                    disabled={loading === plan.key}
                    className="w-full rounded-2xl bg-zinc-200 px-5 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-50"
                  >
                    {loading === plan.key ? "Updating..." : "Upgrade"}
                  </button>
                )}

                {plan.key !== "FREE" ? (
                  <button
                    onClick={() => upgradeOneTime(plan.key)}
                    disabled={loading === plan.key || !oneTimeReady}
                    className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-5 py-3 text-sm text-zinc-300 hover:bg-zinc-900 disabled:opacity-50"
                  >
                    {loading === plan.key ? "Updating..." : "Pay by bank transfer (30 days)"}
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          href="/account/billing"
          className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
        >
          View billing history
        </a>
      </div>

      {subscription?.code && activePlan !== "FREE" ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5 text-sm text-zinc-400">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              Subscription status:{" "}
              <span className="text-zinc-100 font-semibold">
                {subscription.status ?? "active"}
              </span>
            </div>
            <button
              onClick={cancelSubscription}
              disabled={canceling}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900 disabled:opacity-50"
            >
              {canceling ? "Canceling..." : "Cancel subscription"}
            </button>
          </div>
          <div className="mt-2 text-xs text-zinc-500">
            Canceling will downgrade you to FREE after confirmation.
          </div>
        </div>
      ) : subscription?.expiresAt && activePlan !== "FREE" ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5 text-sm text-zinc-400">
          Access expires on{" "}
          <span className="text-zinc-100 font-semibold">
            {new Date(subscription.expiresAt).toLocaleString()}
          </span>
          .
        </div>
      ) : null}
    </div>
  );
}
