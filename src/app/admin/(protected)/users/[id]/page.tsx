import Link from "next/link";
import { redirect } from "next/navigation";
import UserPlanEditor from "../UserPlanEditor";

export default async function AdminUserPage({ params }: { params: { id: string } }) {
  const base = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const res = await fetch(`${base}/api/admin/users/${params.id}`, { cache: "no-store" });

  if (!res.ok) redirect("/admin/users");

  const data = await res.json();
  const u = data.user;
  const totals = data.totals;
  const topThreads = data.topThreads ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">User detail</h1>
          <p className="text-sm text-zinc-500">{u.email ?? u.name ?? u.id}</p>
        </div>
        <Link
          href="/admin/users"
          className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
        >
          Back
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card title={`Calls (last ${data.windowDays}d)`} value={totals.calls.toLocaleString()} />
        <Card title={`Tokens (last ${data.windowDays}d)`} value={totals.tokens.toLocaleString()} />
        <Card title={`Cost (last ${data.windowDays}d)`} value={`$${Number(totals.cost).toFixed(4)}`} />
      </div>

      <UserPlanEditor userId={u.id} currentPlan={u.plan ?? "FREE"} />

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4 text-sm text-zinc-300">
        <div className="text-xs uppercase tracking-wide text-zinc-500">Billing status</div>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          <div>
            <div className="text-xs text-zinc-500">Subscription status</div>
            <div className="text-zinc-200">{u.subscriptionStatus ?? "N/A"}</div>
          </div>
          <div>
            <div className="text-xs text-zinc-500">Subscription updated</div>
            <div className="text-zinc-200">
              {u.subscriptionUpdatedAt
                ? new Date(u.subscriptionUpdatedAt).toLocaleString()
                : "N/A"}
            </div>
          </div>
          <div>
            <div className="text-xs text-zinc-500">Plan expires at</div>
            <div className="text-zinc-200">
              {u.planExpiresAt ? new Date(u.planExpiresAt).toLocaleString() : "N/A"}
            </div>
          </div>
          <div>
            <div className="text-xs text-zinc-500">Paystack subscription</div>
            <div className="text-zinc-200">{u.paystackSubscriptionCode ?? "N/A"}</div>
          </div>
          <div>
            <div className="text-xs text-zinc-500">Paystack customer</div>
            <div className="text-zinc-200">{u.paystackCustomerCode ?? "N/A"}</div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
        <div className="bg-zinc-900/40 px-4 py-3 text-sm font-semibold">
          Top threads (by cost)
        </div>

        <div className="divide-y divide-zinc-800">
          {topThreads.map((t: any) => (
            <div key={t.threadId} className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
              <div className="min-w-0">
                <div className="truncate font-medium">{t.title}</div>
                <div className="text-xs text-zinc-500">
                  {t.calls.toLocaleString()} calls - {t.tokens.toLocaleString()} tokens
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold">${Number(t.cost).toFixed(4)}</div>
                <div className="text-xs text-zinc-500">cost</div>
              </div>
            </div>
          ))}
          {topThreads.length === 0 && (
            <div className="px-4 py-6 text-zinc-500">No thread usage yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
      <div className="text-xs uppercase tracking-wide text-zinc-500">{title}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}
