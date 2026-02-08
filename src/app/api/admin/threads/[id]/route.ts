import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin.ok) return NextResponse.json({ error: "Unauthorized" }, { status: admin.status });

  const thread = await prisma.chatThread.findUnique({
    where: { id: params.id },
    include: {
      user: { select: { id: true, email: true, name: true } },
      _count: { select: { messages: true } },
    },
  });

  if (!thread) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const windowDays = 30;
  const since = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000);

  const usage = await prisma.usageLog.aggregate({
    where: { threadId: thread.id, createdAt: { gte: since } },
    _sum: { totalTokens: true, costUsd: true },
    _count: { _all: true },
  });

  const messages = await prisma.message.findMany({
    where: { threadId: thread.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: { id: true, role: true, content: true, createdAt: true },
  });

  return NextResponse.json({
    thread: {
      id: thread.id,
      title: thread.title,
      createdAt: thread.createdAt,
      updatedAt: thread.updatedAt,
      user: thread.user,
      messageCount: thread._count.messages,
    },
    windowDays,
    usage: {
      calls: usage._count._all ?? 0,
      tokens: usage._sum.totalTokens ?? 0,
      cost: usage._sum.costUsd ?? 0,
    },
    messages,
  });
}
