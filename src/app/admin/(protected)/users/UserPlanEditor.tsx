"use client";

import { useState } from "react";

type Plan = "FREE" | "PLUS" | "PRO";

export default function UserPlanEditor({
  userId,
  currentPlan,
}: {
  userId: string;
  currentPlan: Plan;
}) {
  const [plan, setPlan] = useState<Plan>(currentPlan);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    setStatus(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(data?.error ?? "Failed to update plan.");
        return;
      }
      setStatus("Plan updated.");
    } catch {
      setStatus("Network error.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
      <div className="text-xs uppercase tracking-wide text-zinc-500">User plan</div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <select
          value={plan}
          onChange={(e) => setPlan(e.target.value as Plan)}
          className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
        >
          <option value="FREE">Free</option>
          <option value="PLUS">Plus</option>
          <option value="PRO">Pro</option>
        </select>
        <button
          onClick={save}
          disabled={saving}
          className="rounded-xl bg-zinc-200 px-3 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        {status && <div className="text-sm text-zinc-400">{status}</div>}
      </div>
    </div>
  );
}
