import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin.ok) return NextResponse.json({ error: "Unauthorized" }, { status: admin.status });

  const { searchParams } = new URL(req.url);
  const days = Math.min(Number(searchParams.get("days") ?? 30), 180);

  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const topUsersAgg = await prisma.usageLog.groupBy({
    by: ["userId"],
    where: { createdAt: { gte: since } },
    _sum: { totalTokens: true, costUsd: true },
    _count: { _all: true },
    orderBy: { _sum: { costUsd: "desc" } },
    take: 10,
  });

  const userIds = topUsersAgg.map((x) => x.userId);

  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, email: true, name: true },
  });

  const usersMap = new Map(users.map((u) => [u.id, u]));

  const topUsers = topUsersAgg.map((x) => ({
    userId: x.userId,
    email: usersMap.get(x.userId)?.email ?? null,
    name: usersMap.get(x.userId)?.name ?? null,
    calls: x._count._all,
    tokens: x._sum.totalTokens ?? 0,
    cost: x._sum.costUsd ?? 0,
  }));

  const topThreadsAgg = await prisma.usageLog.groupBy({
    by: ["threadId"],
    where: { createdAt: { gte: since }, threadId: { not: null } },
    _sum: { totalTokens: true, costUsd: true },
    _count: { _all: true },
    orderBy: { _sum: { costUsd: "desc" } },
    take: 10,
  });

  const threadIds = topThreadsAgg.map((x) => x.threadId!).filter(Boolean);

  const threads = await prisma.chatThread.findMany({
    where: { id: { in: threadIds } },
    select: { id: true, title: true, userId: true, updatedAt: true },
  });

  const threadsMap = new Map(threads.map((t) => [t.id, t]));

  const topThreads = topThreadsAgg.map((x) => ({
    threadId: x.threadId,
    title: threadsMap.get(x.threadId!)?.title ?? "Unknown",
    ownerUserId: threadsMap.get(x.threadId!)?.userId ?? null,
    calls: x._count._all,
    tokens: x._sum.totalTokens ?? 0,
    cost: x._sum.costUsd ?? 0,
  }));

  return NextResponse.json({ days, topUsers, topThreads });
}
