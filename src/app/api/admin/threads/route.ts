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
            { title: { contains: q, mode: "insensitive" } },
            { user: { email: { contains: q, mode: "insensitive" } } },
            { user: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : undefined;

  const threads = await prisma.chatThread.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take,
    include: {
      user: { select: { email: true, name: true } },
      _count: { select: { messages: true } },
    },
  });

  const ids = threads.map((t) => t.id);
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const usageAgg = ids.length
    ? await prisma.usageLog.groupBy({
        by: ["threadId"],
        where: { threadId: { in: ids }, createdAt: { gte: since } },
        _count: { _all: true },
        _sum: { totalTokens: true, costUsd: true },
      })
    : [];

  const usageMap = new Map(usageAgg.map((u) => [u.threadId, u]));

  const data = threads.map((t) => {
    const usage = usageMap.get(t.id);
    return {
      id: t.id,
      title: t.title,
      updatedAt: t.updatedAt,
      createdAt: t.createdAt,
      user: t.user,
      messageCount: t._count.messages,
      usage30d: {
        calls: usage?._count._all ?? 0,
        tokens: usage?._sum.totalTokens ?? 0,
        cost: usage?._sum.costUsd ?? 0,
      },
    };
  });

  return NextResponse.json({ threads: data, windowDays: 30 });
}
