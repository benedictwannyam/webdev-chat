import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin.ok) return NextResponse.json({ error: "Unauthorized" }, { status: admin.status });

  const { searchParams } = new URL(req.url);
  const days = Math.min(Number(searchParams.get("days") ?? 30), 180);

  const rows = await prisma.$queryRaw<
    Array<{ day: string; calls: number; tokens: number; cost: number }>
  >`
    SELECT
      to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS day,
      COUNT(*)::int AS calls,
      COALESCE(SUM("totalTokens"), 0)::int AS tokens,
      COALESCE(SUM("costUsd"), 0)::float8 AS cost
    FROM "UsageLog"
    WHERE "createdAt" >= (NOW() - (${days}::int || ' days')::interval)
    GROUP BY 1
    ORDER BY 1 ASC
  `;

  return NextResponse.json({ days, series: rows });
}
