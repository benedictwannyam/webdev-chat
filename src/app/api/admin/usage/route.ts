import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true },
  });
  if (!me?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const logs = await prisma.usageLog.findMany({
    where: { createdAt: { gte: since } },
    orderBy: { createdAt: "desc" },
    take: 500,
    select: { createdAt: true, model: true, totalTokens: true, costUsd: true, userId: true },
  });

  const totals = logs.reduce(
    (acc, x) => {
      acc.tokens += x.totalTokens;
      acc.cost += x.costUsd;
      acc.calls += 1;
      return acc;
    },
    { calls: 0, tokens: 0, cost: 0 }
  );

  return NextResponse.json({ since, totals, logs });
}
