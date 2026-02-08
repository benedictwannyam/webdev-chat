"use client";

import { useMemo, useState } from "react";

type Plan = {
  id: string;
  name: string;
  price: string;
  note: string | null;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  highlight: boolean;
  sortOrder: number;
  isActive: boolean;
  planKey: "FREE" | "PLUS" | "PRO" | null;
  amountNgn: number | null;
  paystackPlanCode: string | null;
  interval: string | null;
};

type NewPlan = Omit<Plan, "id">;

const emptyPlan: NewPlan = {
  name: "",
  price: "",
  note: "",
  features: [],
  ctaLabel: "Create account",
  ctaHref: "/register",
  highlight: false,
  sortOrder: 0,
  isActive: true,
  planKey: null,
  amountNgn: null,
  paystackPlanCode: "",
  interval: "monthly",
};

const PRICE_STEP = 100;

function adjustPrice(value: string, delta: number) {
  const match = value.match(/-?\d+(?:\.\d+)?/);
  if (!match) return value;
  const num = parseFloat(match[0]);
  if (Number.isNaN(num)) return value;
  const next = Math.max(0, num + delta);
  return value.replace(match[0], String(next));
}

export default function PricingClient({ initialPlans }: { initialPlans: Plan[] }) {
  const [plans, setPlans] = useState<Plan[]>(initialPlans);
  const [draft, setDraft] = useState<NewPlan>(emptyPlan);
  const [status, setStatus] = useState<string | null>(null);

  const sorted = useMemo(() => {
    return [...plans].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }, [plans]);

  const updatePlanField = (id: string, field: keyof Plan, value: any) => {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const updatePlanFeatures = (id: string, value: string) => {
    const features = value
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);
    updatePlanField(id, "features", features);
  };

  const savePlan = async (plan: Plan) => {
    setStatus(null);
    const res = await fetch(`/api/admin/pricing/${plan.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(plan),
    });
    if (!res.ok) {
      setStatus("Failed to save plan.");
      return;
    }
    const data = await res.json();
    if (data?.plan) {
      setPlans((prev) => prev.map((p) => (p.id === data.plan.id ? data.plan : p)));
      setStatus("Saved.");
    }
  };

  const deletePlan = async (id: string) => {
    if (!confirm("Delete this plan?")) return;
    setStatus(null);
    try {
      const res = await fetch(`/api/admin/pricing/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        setStatus(text ? `Delete failed: ${text}` : "Failed to delete plan.");
        return;
      }
      setPlans((prev) => prev.filter((p) => p.id !== id));
      setStatus("Deleted.");
    } catch {
      setStatus("Network error while deleting.");
    }
  };

  const createPlan = async () => {
    setStatus(null);
    if (!draft.name || !draft.price) {
      setStatus("Name and price are required.");
      return;
    }

    const res = await fetch("/api/admin/pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (!res.ok) {
      setStatus("Failed to create plan.");
      return;
    }
    const data = await res.json();
    if (data?.plan) {
      setPlans((prev) => [...prev, data.plan]);
      setDraft(emptyPlan);
      setStatus("Plan created.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
        <h2 className="text-lg font-semibold">Add pricing plan</h2>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <Field label="Name">
            <input
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="Pro"
            />
          </Field>
          <Field label="Plan key">
            <select
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
              value={draft.planKey ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, planKey: (e.target.value || null) as any })
              }
            >
              <option value="">Not set</option>
              <option value="FREE">FREE</option>
              <option value="PLUS">PLUS</option>
              <option value="PRO">PRO</option>
            </select>
          </Field>
          <Field label="Price (editable)">
            <div className="flex gap-2">
              <input
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                value={draft.price}
                onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                placeholder="NGN 0 / mo"
              />
              <button
                type="button"
                onClick={() => setDraft({ ...draft, price: adjustPrice(draft.price, -PRICE_STEP) })}
                className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
                title={`Decrease by ${PRICE_STEP}`}
              >
                -
              </button>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, price: adjustPrice(draft.price, PRICE_STEP) })}
                className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
                title={`Increase by ${PRICE_STEP}`}
              >
                +
              </button>
            </div>
            <div className="mt-1 text-xs text-zinc-500">
              Tip: Use numbers in the price so +/- can adjust it (step: {PRICE_STEP}).
            </div>
          </Field>
          <Field label="Amount (NGN)">
            <input
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
              type="number"
              value={draft.amountNgn ?? ""}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  amountNgn: e.target.value ? Number(e.target.value) : null,
                })
              }
              placeholder="5000"
            />
          </Field>
          <Field label="Paystack plan code">
            <input
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
              value={draft.paystackPlanCode ?? ""}
              onChange={(e) => setDraft({ ...draft, paystackPlanCode: e.target.value })}
              placeholder="PLN_xxx"
            />
          </Field>
          <Field label="Interval">
            <input
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
              value={draft.interval ?? ""}
              onChange={(e) => setDraft({ ...draft, interval: e.target.value })}
              placeholder="monthly"
            />
          </Field>
          <Field label="Note">
            <input
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
              value={draft.note ?? ""}
              onChange={(e) => setDraft({ ...draft, note: e.target.value })}
              placeholder="Best for daily developers"
            />
          </Field>
          <Field label="CTA label">
            <input
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
              value={draft.ctaLabel}
              onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })}
              placeholder="Get started"
            />
          </Field>
          <Field label="CTA href">
            <input
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
              value={draft.ctaHref}
              onChange={(e) => setDraft({ ...draft, ctaHref: e.target.value })}
              placeholder="/register"
            />
          </Field>
          <Field label="Sort order">
            <input
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
              type="number"
              value={draft.sortOrder}
              onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })}
            />
          </Field>
        </div>

        <div className="mt-3">
          <Field label="Features (one per line)">
            <textarea
              className="min-h-[120px] w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
              value={draft.features.join("\n")}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  features: e.target.value
                    .split("\n")
                    .map((x) => x.trim())
                    .filter(Boolean),
                })
              }
            />
          </Field>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={draft.highlight}
              onChange={(e) => setDraft({ ...draft, highlight: e.target.checked })}
            />
            Highlight
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
            />
            Active
          </label>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={createPlan}
            className="rounded-xl bg-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-950"
          >
            Add plan
          </button>
          {status && <div className="text-sm text-zinc-400">{status}</div>}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Existing plans</h2>
        {sorted.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 text-sm text-zinc-400">
            No pricing plans yet.
          </div>
        ) : (
          sorted.map((plan) => (
            <div key={plan.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5">
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Name">
                  <input
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                    value={plan.name}
                    onChange={(e) => updatePlanField(plan.id, "name", e.target.value)}
                  />
                </Field>
                <Field label="Plan key">
                  <select
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                    value={plan.planKey ?? ""}
                    onChange={(e) =>
                      updatePlanField(plan.id, "planKey", (e.target.value || null) as any)
                    }
                  >
                    <option value="">Not set</option>
                    <option value="FREE">FREE</option>
                    <option value="PLUS">PLUS</option>
                    <option value="PRO">PRO</option>
                  </select>
                </Field>
                <Field label="Price (editable)">
                  <div className="flex gap-2">
                    <input
                      className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                      value={plan.price}
                      onChange={(e) => updatePlanField(plan.id, "price", e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updatePlanField(plan.id, "price", adjustPrice(plan.price, -PRICE_STEP))
                      }
                      className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
                      title={`Decrease by ${PRICE_STEP}`}
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updatePlanField(plan.id, "price", adjustPrice(plan.price, PRICE_STEP))
                      }
                      className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
                      title={`Increase by ${PRICE_STEP}`}
                    >
                      +
                    </button>
                  </div>
                  <div className="mt-1 text-xs text-zinc-500">
                    Tip: Use numbers in the price so +/- can adjust it (step: {PRICE_STEP}).
                  </div>
                </Field>
                <Field label="Amount (NGN)">
                  <input
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                    type="number"
                    value={plan.amountNgn ?? ""}
                    onChange={(e) =>
                      updatePlanField(
                        plan.id,
                        "amountNgn",
                        e.target.value ? Number(e.target.value) : null
                      )
                    }
                    placeholder="5000"
                  />
                </Field>
                <Field label="Paystack plan code">
                  <input
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                    value={plan.paystackPlanCode ?? ""}
                    onChange={(e) => updatePlanField(plan.id, "paystackPlanCode", e.target.value)}
                    placeholder="PLN_xxx"
                  />
                </Field>
                <Field label="Interval">
                  <input
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                    value={plan.interval ?? ""}
                    onChange={(e) => updatePlanField(plan.id, "interval", e.target.value)}
                    placeholder="monthly"
                  />
                </Field>
                <Field label="Note">
                  <input
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                    value={plan.note ?? ""}
                    onChange={(e) => updatePlanField(plan.id, "note", e.target.value)}
                  />
                </Field>
                <Field label="CTA label">
                  <input
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                    value={plan.ctaLabel}
                    onChange={(e) => updatePlanField(plan.id, "ctaLabel", e.target.value)}
                  />
                </Field>
                <Field label="CTA href">
                  <input
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                    value={plan.ctaHref}
                    onChange={(e) => updatePlanField(plan.id, "ctaHref", e.target.value)}
                  />
                </Field>
                <Field label="Sort order">
                  <input
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                    type="number"
                    value={plan.sortOrder}
                    onChange={(e) => updatePlanField(plan.id, "sortOrder", Number(e.target.value))}
                  />
                </Field>
              </div>

              <div className="mt-3">
                <Field label="Features (one per line)">
                  <textarea
                    className="min-h-[120px] w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
                    value={plan.features.join("\n")}
                    onChange={(e) => updatePlanFeatures(plan.id, e.target.value)}
                  />
                </Field>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={plan.highlight}
                    onChange={(e) => updatePlanField(plan.id, "highlight", e.target.checked)}
                  />
                  Highlight
                </label>
                <label className="flex items-center gap-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={plan.isActive}
                    onChange={(e) => updatePlanField(plan.id, "isActive", e.target.checked)}
                  />
                  Active
                </label>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  onClick={() => savePlan(plan)}
                  className="rounded-xl bg-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-950"
                >
                  Save
                </button>
                <button
                  onClick={() => deletePlan(plan.id)}
                  className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1 text-xs text-zinc-500">{label}</div>
      {children}
    </label>
  );
}
