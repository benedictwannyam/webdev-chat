import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logSystemError } from "@/lib/systemLog";

function verifySignature(body: string, signature: string | null) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signature) return false;
  const hash = crypto.createHmac("sha512", secret).update(body).digest("hex");
  return hash === signature;
}

function mapPlanName(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("free") || lower.includes("starter")) return "FREE";
  if (lower.includes("plus")) return "PLUS";
  if (lower.includes("pro")) return "PRO";
  return null;
}

async function findUserFromEvent(data: any) {
  const userId = data?.metadata?.userId;
  if (userId) {
    return prisma.user.findUnique({ where: { id: userId } });
  }
  const email = data?.customer?.email;
  if (email) {
    return prisma.user.findUnique({ where: { email } });
  }
  const customerCode = data?.customer?.customer_code;
  if (customerCode) {
    return prisma.user.findFirst({ where: { paystackCustomerCode: customerCode } });
  }
  return null;
}

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  if (!verifySignature(body, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: any;
  try {
    payload = JSON.parse(body);
  } catch (err) {
    await logSystemError("paystack.webhook.parse", err);
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const event = payload?.event as string | undefined;
  const data = payload?.data;

  try {
    if (!event) {
      return NextResponse.json({ ok: true });
    }

    const user = await findUserFromEvent(data);
    if (!user) {
      return NextResponse.json({ ok: true });
    }

    const planCode = data?.plan?.plan_code ?? data?.plan_code ?? null;
    const planKey =
      data?.metadata?.planKey ??
      (planCode ? mapPlanName(planCode) : null);
    const mode = data?.metadata?.mode;
    const durationDays = Number(
      data?.metadata?.durationDays ?? process.env.ONE_TIME_PLAN_DAYS ?? 30
    );

    const amountNgn =
      typeof data?.amount === "number" ? Math.round(data.amount / 100) : null;

    await prisma.billingEvent.create({
      data: {
        userId: user.id,
        event,
        status: data?.status ?? null,
        amountNgn,
        reference: data?.reference ?? null,
        planCode: planCode ?? null,
        subscriptionCode:
          data?.subscription?.subscription_code ??
          data?.subscription_code ??
          null,
        meta: data ?? null,
      },
    });

    if (event === "charge.success" || event === "subscription.create") {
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
          where: { id: user.id },
          data: {
            plan: resolvedPlan,
            paystackCustomerCode: data?.customer?.customer_code ?? user.paystackCustomerCode,
            paystackSubscriptionCode:
              data?.subscription?.subscription_code ??
              data?.subscription_code ??
              user.paystackSubscriptionCode,
            paystackEmailToken:
              data?.subscription?.email_token ?? data?.email_token ?? user.paystackEmailToken,
            subscriptionStatus: mode === "one_time" ? "one_time" : "active",
            subscriptionUpdatedAt: new Date(),
            planExpiresAt:
              mode === "one_time"
                ? new Date(Date.now() + Math.max(1, durationDays) * 24 * 60 * 60 * 1000)
                : null,
          },
        });
      }
    }

    if (
      event === "subscription.disable" ||
      event === "subscription.not_renew" ||
      event === "charge.failed" ||
      event === "invoice.payment_failed"
    ) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          plan: "FREE",
          subscriptionStatus: "canceled",
          subscriptionUpdatedAt: new Date(),
        },
      });
    }
  } catch (err) {
    await logSystemError("paystack.webhook", err);
  }

  return NextResponse.json({ ok: true });
}
