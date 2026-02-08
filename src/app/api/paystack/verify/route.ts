import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { paystackRequest } from "@/lib/paystack";

function mapPlanName(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("free") || lower.includes("starter")) return "FREE";
  if (lower.includes("plus")) return "PLUS";
  if (lower.includes("pro")) return "PRO";
  return null;
}

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const reference = searchParams.get("reference");
  if (!reference) return NextResponse.json({ error: "Missing reference" }, { status: 400 });

  const verify = await paystackRequest<{
    status: boolean;
    data: {
      status: string;
      metadata?: { userId?: string; planKey?: string };
      customer?: { customer_code?: string; email?: string };
      subscription?: { subscription_code?: string; email_token?: string };
      plan?: { plan_code?: string };
      plan_code?: string;
    };
  }>(`/transaction/verify/${encodeURIComponent(reference)}`);

  const payload = verify.data;
  const success = payload.status === "success";

  if (!success) {
    return NextResponse.json({ ok: false, status: payload.status });
  }

  const planCode = payload.plan?.plan_code ?? payload.plan_code ?? null;
  const mode = payload.metadata?.mode;
  const durationDays = Number(payload.metadata?.durationDays ?? process.env.ONE_TIME_PLAN_DAYS ?? 30);
  const planKey =
    payload.metadata?.planKey ??
    (payload.plan_code ? mapPlanName(payload.plan_code) : null) ??
    (payload.plan?.plan_code ? mapPlanName(payload.plan.plan_code) : null);

  const planRecord = await prisma.pricingPlan.findFirst({
    where: {
      OR: [
        ...(planKey ? [{ planKey: planKey as any }] : []),
        ...(planCode ? [{ paystackPlanCode: planCode }] : []),
      ],
    },
    select: { planKey: true },
  });

  const resolvedPlan = planRecord?.planKey ?? (planKey as any) ?? null;

  if (resolvedPlan && resolvedPlan !== "FREE") {
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        plan: resolvedPlan,
        paystackCustomerCode: payload.customer?.customer_code ?? undefined,
        paystackSubscriptionCode: payload.subscription?.subscription_code ?? undefined,
        paystackEmailToken: payload.subscription?.email_token ?? undefined,
        subscriptionStatus: mode === "one_time" ? "one_time" : "active",
        subscriptionUpdatedAt: new Date(),
        planExpiresAt:
          mode === "one_time"
            ? new Date(Date.now() + Math.max(1, durationDays) * 24 * 60 * 60 * 1000)
            : null,
      },
    });
  }

  const amountNgn =
    typeof payload?.amount === "number" ? Math.round(payload.amount / 100) : null;
  await prisma.billingEvent.create({
    data: {
      userId: session.user.id,
      event: "transaction.verify",
      status: payload.status ?? null,
      amountNgn,
      reference,
      planCode: planCode ?? null,
      subscriptionCode: payload.subscription?.subscription_code ?? null,
      meta: payload ?? null,
    },
  });

  return NextResponse.json({ ok: true, status: payload.status });
}
