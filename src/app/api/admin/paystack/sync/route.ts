import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { paystackRequest } from "@/lib/paystack";
import { logSystemError } from "@/lib/systemLog";

type PaystackPlan = {
  plan_code: string;
  name: string;
  amount: number;
  interval: string;
};

function mapPlanName(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("free") || lower.includes("starter")) return "FREE";
  if (lower.includes("plus")) return "PLUS";
  if (lower.includes("pro")) return "PRO";
  return null;
}

export async function POST() {
  const admin = await requireAdmin();
  if (!admin.ok) return NextResponse.json({ error: "Unauthorized" }, { status: admin.status });

  try {
    const data = await paystackRequest<{ status: boolean; data: PaystackPlan[] }>("/plan");
    const plans = data.data ?? [];
    if (!plans.length) return NextResponse.json({ ok: true, updated: 0 });

    const dbPlans = await prisma.pricingPlan.findMany();
    let updated = 0;

    for (const dbPlan of dbPlans) {
      const key = dbPlan.planKey ?? mapPlanName(dbPlan.name);
      const match =
        (dbPlan.paystackPlanCode
          ? plans.find((p) => p.plan_code === dbPlan.paystackPlanCode)
          : null) ??
        (key ? plans.find((p) => mapPlanName(p.name) === key) : null);

      if (!match) continue;

      await prisma.pricingPlan.update({
        where: { id: dbPlan.id },
        data: {
          paystackPlanCode: match.plan_code,
          amountNgn: Math.round(match.amount / 100),
          interval: match.interval,
          planKey: (key as any) ?? dbPlan.planKey,
        },
      });
      updated += 1;
    }

    return NextResponse.json({ ok: true, updated });
  } catch (err) {
    await logSystemError("paystack.sync", err);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
