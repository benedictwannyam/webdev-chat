import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin.ok) return NextResponse.json({ error: "Unauthorized" }, { status: admin.status });

  const { searchParams } = new URL(req.url);
  const days = Math.min(Number(searchParams.get("days") ?? 30), 365);
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const logs = await prisma.usageLog.findMany({
    where: { createdAt: { gte: since } },
    orderBy: { createdAt: "desc" },
    take: 5000,
    select: {
      createdAt: true,
      userId: true,
      threadId: true,
      model: true,
      inputTokens: true,
      outputTokens: true,
      totalTokens: true,
      costUsd: true,
    },
  });

  const header = [
    "createdAt",
    "userId",
    "threadId",
    "model",
    "inputTokens",
    "outputTokens",
    "totalTokens",
    "costUsd",
  ];

  const lines = [
    header.join(","),
    ...logs.map((l) =>
      [
        l.createdAt.toISOString(),
        l.userId,
        l.threadId ?? "",
        l.model,
        l.inputTokens,
        l.outputTokens,
        l.totalTokens,
        l.costUsd,
      ]
        .map(csv)
        .join(",")
    ),
  ];

  const body = lines.join("\n");

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename=\"usage_logs_last_${days}d.csv\"`,
      "Cache-Control": "no-store",
    },
  });
}

function csv(v: unknown) {
  const s = String(v ?? "");
  if (/[,\"\\n]/.test(s)) return `\"${s.replace(/\"/g, '\"\"')}\"`;
  return s;
}
