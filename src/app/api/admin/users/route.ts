import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin.ok) return NextResponse.json({ error: "Unauthorized" }, { status: admin.status });

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const take = Math.min(Number(searchParams.get("take") ?? 50), 100);

  const where =
    q.length > 0
      ? {
          OR: [
            { email: { contains: q, mode: "insensitive" } },
            { name: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined;

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      email: true,
      name: true,
      isAdmin: true,
      plan: true,
      emailVerified: true,
      subscriptionStatus: true,
      subscriptionUpdatedAt: true,
      createdAt: true,
    },
  });

  const ids = users.map((u) => u.id);
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const usageAgg = ids.length
    ? await prisma.usageLog.groupBy({
        by: ["userId"],
        where: { userId: { in: ids }, createdAt: { gte: since } },
        _count: { _all: true },
        _sum: { totalTokens: true, costUsd: true },
        _max: { createdAt: true },
      })
    : [];

  const usageMap = new Map(usageAgg.map((u) => [u.userId, u]));

  const data = users.map((u) => {
    const usage = usageMap.get(u.id);
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      isAdmin: u.isAdmin,
      plan: u.plan,
      emailVerified: u.emailVerified,
      subscriptionStatus: u.subscriptionStatus,
      subscriptionUpdatedAt: u.subscriptionUpdatedAt,
      createdAt: u.createdAt,
      usage30d: {
        calls: usage?._count._all ?? 0,
        tokens: usage?._sum.totalTokens ?? 0,
        cost: usage?._sum.costUsd ?? 0,
        lastActiveAt: usage?._max.createdAt ?? null,
      },
    };
  });

  return NextResponse.json({ users: data, windowDays: 30 });
}
