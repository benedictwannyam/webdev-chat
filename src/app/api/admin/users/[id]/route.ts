import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { z } from "zod";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin.ok) return NextResponse.json({ error: "Unauthorized" }, { status: admin.status });

  const user = await prisma.user.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
      plan: true,
      subscriptionStatus: true,
      subscriptionUpdatedAt: true,
      paystackCustomerCode: true,
      paystackSubscriptionCode: true,
      planExpiresAt: true,
    },
  });

  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const totals = await prisma.usageLog.aggregate({
    where: { userId: user.id, createdAt: { gte: since } },
    _sum: { totalTokens: true, costUsd: true },
    _count: { _all: true },
  });

  const topThreadsAgg = await prisma.usageLog.groupBy({
    by: ["threadId"],
    where: { userId: user.id, createdAt: { gte: since }, threadId: { not: null } },
    _sum: { totalTokens: true, costUsd: true },
    _count: { _all: true },
    orderBy: { _sum: { costUsd: "desc" } },
    take: 15,
  });

  const threadIds = topThreadsAgg.map((x) => x.threadId!).filter(Boolean);

  const threads = await prisma.chatThread.findMany({
    where: { id: { in: threadIds } },
    select: { id: true, title: true, updatedAt: true },
  });

  const threadsMap = new Map(threads.map((t) => [t.id, t]));

  const topThreads = topThreadsAgg.map((x) => ({
    threadId: x.threadId,
    title: threadsMap.get(x.threadId!)?.title ?? "Unknown",
    calls: x._count._all,
    tokens: x._sum.totalTokens ?? 0,
    cost: x._sum.costUsd ?? 0,
  }));

  return NextResponse.json({
    user,
    windowDays: 30,
    totals: {
      calls: totals._count._all,
      tokens: totals._sum.totalTokens ?? 0,
      cost: totals._sum.costUsd ?? 0,
    },
    topThreads,
  });
}

const PlanSchema = z.object({
  plan: z.enum(["FREE", "PLUS", "PRO"]),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin.ok) return NextResponse.json({ error: "Unauthorized" }, { status: admin.status });

  const body = await req.json().catch(() => null);
  const parsed = PlanSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const user = await prisma.user.update({
    where: { id: params.id },
    data: { plan: parsed.data.plan },
    select: { id: true, plan: true },
  });

  return NextResponse.json({ user });
}
