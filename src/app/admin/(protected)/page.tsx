import Link from "next/link";
import { prisma } from "@/lib/prisma";
import AnalyticsClient from "../AnalyticsClient";

const OVERVIEW_DAYS = 7;

export default async function AdminOverviewPage() {
  const since = new Date(Date.now() - OVERVIEW_DAYS * 24 * 60 * 60 * 1000);

  const [usageAgg, userCount, newUsers, activeUsersAgg, recentLogs, dailySeries] =
    await Promise.all([
      prisma.usageLog.aggregate({
        where: { createdAt: { gte: since } },
        _sum: { totalTokens: true, costUsd: true },
        _count: { _all: true },
      }),
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: since } } }),
      prisma.usageLog.groupBy({
        by: ["userId"],
        where: { createdAt: { gte: since } },
      }),
      prisma.usageLog.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { email: true, name: true } } },
      }),
      prisma.$queryRaw<
        Array<{ day: string; calls: number; tokens: number; cost: number }>
      >`
        SELECT
          to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS day,
          COUNT(*)::int AS calls,
          COALESCE(SUM("totalTokens"), 0)::int AS tokens,
          COALESCE(SUM("costUsd"), 0)::float8 AS cost
        FROM "UsageLog"
        WHERE "createdAt" >= (NOW() - (${OVERVIEW_DAYS}::int || ' days')::interval)
        GROUP BY 1
        ORDER BY 1 ASC
      `,
    ]);

  const series = dailySeries.map((x) => ({
    day: x.day,
    calls: x.calls,
    tokens: x.tokens,
    cost: x.cost,
  }));

  const totalCalls = usageAgg._count._all ?? 0;
  const totalTokens = usageAgg._sum.totalTokens ?? 0;
  const totalCost = usageAgg._sum.costUsd ?? 0;
  const activeUsers = activeUsersAgg.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Admin overview</h1>
          <p className="text-sm text-zinc-500">Last {OVERVIEW_DAYS} days snapshot.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/usage"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
          >
            View full analytics
          </Link>
          <Link
            href="/admin/pricing"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
          >
            Manage pricing
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total calls" value={totalCalls.toLocaleString()} />
        <StatCard title="Total tokens" value={totalTokens.toLocaleString()} />
        <StatCard title="Total cost (USD)" value={`$${Number(totalCost).toFixed(4)}`} />
        <StatCard title="Active users" value={activeUsers.toLocaleString()} />
        <StatCard title="Total users" value={userCount.toLocaleString()} />
        <StatCard title="New users" value={newUsers.toLocaleString()} />
      </div>

      <div className="text-zinc-200">
        <AnalyticsClient series={series} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
          <div className="bg-zinc-900/40 px-4 py-3 text-sm font-semibold">Recent usage</div>
          <div className="divide-y divide-zinc-800">
            {recentLogs.map((log) => (
              <div key={log.id} className="px-4 py-3 text-sm flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="truncate font-medium">
                    {log.user?.email ?? log.user?.name ?? "Unknown user"}
                  </div>
                  <div className="text-xs text-zinc-500">
                    {log.model} • {log.createdAt.toISOString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">${Number(log.costUsd).toFixed(4)}</div>
                  <div className="text-xs text-zinc-500">{log.totalTokens.toLocaleString()} tokens</div>
                </div>
              </div>
            ))}
            {recentLogs.length === 0 && (
              <div className="px-4 py-6 text-zinc-500">No usage yet.</div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
          <div className="text-sm font-semibold">Quick actions</div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <QuickLink href="/admin/users" label="Manage users" />
            <QuickLink href="/admin/threads" label="Review threads" />
            <QuickLink href="/admin/logs" label="View logs & errors" />
            <QuickLink href="/admin/settings" label="System settings" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
      <div className="text-xs uppercase tracking-wide text-zinc-500">{title}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-300 hover:bg-zinc-900"
    >
      {label}
    </Link>
  );
}
