import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { paystackRequest } from "@/lib/paystack";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { paystackSubscriptionCode: true, paystackEmailToken: true },
  });

  if (!me?.paystackSubscriptionCode || !me?.paystackEmailToken) {
    return NextResponse.json({ error: "No active subscription" }, { status: 400 });
  }

  await paystackRequest("/subscription/disable", {
    method: "POST",
    body: {
      code: me.paystackSubscriptionCode,
      token: me.paystackEmailToken,
    },
  });

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      plan: "FREE",
      subscriptionStatus: "canceled",
      subscriptionUpdatedAt: new Date(),
    },
  });

  return NextResponse.json({ ok: true });
}
