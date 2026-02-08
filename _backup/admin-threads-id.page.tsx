import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/adminGuard";

const DAY_OPTIONS = [7, 30, 90, 180] as const;

export default async function AdminThreadPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams?: { days?: string };
}) {
  const admin = await requireAdmin();
  if (!admin.ok) redirect(admin.redirectTo);

  const base = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const daysParam = Number(searchParams?.days ?? 30);
  const days = DAY_OPTIONS.includes(daysParam as (typeof DAY_OPTIONS)[number]) ? daysParam : 30;

  const res = await fetch(`${base}/api/admin/threads/${params.id}?days=${days}`, {
    cache: "no-store",
  });

  if (!res.ok) redirect("/admin");

  const data = await res.json();
  const t = data.thread;
  const totals = data.totals;
  const messages = data.messages ?? [];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Thread detail</h1>
            <p className="text-sm text-zinc-500">
              {t.title ?? t.id} - {t.user?.email ?? t.userId}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950 p-1">
              {DAY_OPTIONS.map((d) => (
                <Link
                  key={d}
                  href={`/admin/threads/${params.id}?days=${d}`}
                  className={[
                    "rounded-lg px-2 py-1 text-xs",
                    d === days
                      ? "bg-zinc-200 text-zinc-950"
                      : "text-zinc-300 hover:bg-zinc-900",
                  ].join(" ")}
                >
                  {d}d
                </Link>
              ))}
            </div>
            <Link
              href="/admin"
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
            >
              Back
            </Link>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card title={`Calls (last ${data.windowDays}d)`} value={totals.calls.toLocaleString()} />
          <Card title={`Tokens (last ${data.windowDays}d)`} value={totals.tokens.toLocaleString()} />
          <Card title={`Cost (last ${data.windowDays}d)`} value={`$${Number(totals.cost).toFixed(4)}`} />
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
          <div className="bg-zinc-900/40 px-4 py-3 text-sm font-semibold">
            Last 20 messages
          </div>
          <div className="divide-y divide-zinc-800">
            {messages.map((m: any) => (
              <div key={m.id} className="px-4 py-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <div className="text-xs uppercase tracking-wide text-zinc-500">{m.role}</div>
                  <div className="text-xs text-zinc-500">{new Date(m.createdAt).toLocaleString()}</div>
                </div>
                <div className="mt-2 whitespace-pre-wrap text-zinc-200">{m.content}</div>
              </div>
            ))}
            {messages.length === 0 && (
              <div className="px-4 py-6 text-zinc-500">No messages yet.</div>
            )}
          </div>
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
