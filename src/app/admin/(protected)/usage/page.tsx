import Link from "next/link";
import AnalyticsClient from "../../AnalyticsClient";

const DAY_OPTIONS = [7, 30, 90, 180] as const;

export default async function AdminUsagePage({
  searchParams,
}: {
  searchParams?: { days?: string };
}) {
  const base = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const daysParam = Number(searchParams?.days ?? 30);
  const days = DAY_OPTIONS.includes(daysParam as (typeof DAY_OPTIONS)[number]) ? daysParam : 30;

  const [dailyRes, topRes] = await Promise.all([
    fetch(`${base}/api/admin/usage/daily?days=${days}`, { cache: "no-store" }),
    fetch(`${base}/api/admin/usage/top?days=${days}`, { cache: "no-store" }),
  ]);

  const daily = await dailyRes.json();
  const top = await topRes.json();

  const series = (daily.series ?? []).map((x: any) => ({
    day: x.day,
    calls: x.calls,
    tokens: x.tokens,
    cost: x.cost,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Usage analytics</h1>
          <p className="text-sm text-zinc-500">Usage, cost, and top activity (last {days} days).</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950 p-1">
            {DAY_OPTIONS.map((d) => (
              <Link
                key={d}
                href={`/admin/usage?days=${d}`}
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
            href="/admin/pricing"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
          >
            Manage pricing
          </Link>
        </div>
      </div>

      <div className="text-zinc-200">
        <AnalyticsClient series={series} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <TopTable
          title="Top 10 users (by cost)"
          rows={(top.topUsers ?? []).map((u: any) => ({
            left: u.email ?? u.name ?? u.userId,
            href: u.userId ? `/admin/users/${u.userId}` : undefined,
            calls: u.calls,
            tokens: u.tokens,
            cost: u.cost,
          }))}
        />

        <TopTable
          title="Top 10 threads (by cost)"
          rows={(top.topThreads ?? []).map((t: any) => ({
            left: t.title ?? t.threadId,
            href: t.threadId ? `/admin/threads/${t.threadId}` : undefined,
            calls: t.calls,
            tokens: t.tokens,
            cost: t.cost,
          }))}
        />
      </div>
    </div>
  );
}

function TopTable({
  title,
  rows,
}: {
  title: string;
  rows: Array<{ left: string; calls: number; tokens: number; cost: number; href?: string }>;
}) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
      <div className="bg-zinc-900/40 px-4 py-3 text-sm font-semibold">{title}</div>
      <div className="divide-y divide-zinc-800">
        {rows.map((r, i) => (
          <div key={i} className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
            <div className="min-w-0">
              {r.href ? (
                <Link className="truncate font-medium underline underline-offset-4" href={r.href}>
                  {r.left}
                </Link>
              ) : (
                <div className="truncate font-medium">{r.left}</div>
              )}
              <div className="text-xs text-zinc-500">
                {r.calls.toLocaleString()} calls - {r.tokens.toLocaleString()} tokens
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">${Number(r.cost).toFixed(4)}</div>
              <div className="text-xs text-zinc-500">cost</div>
            </div>
          </div>
        ))}
        {rows.length === 0 && <div className="px-4 py-6 text-zinc-500">No data yet.</div>}
      </div>
    </div>
  );
}
