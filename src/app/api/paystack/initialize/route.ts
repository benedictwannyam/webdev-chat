import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { paystackRequest } from "@/lib/paystack";

const Schema = z.object({
  plan: z.enum(["PLUS", "PRO"]),
});

function mapPlanName(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("free") || lower.includes("starter")) return "FREE";
  if (lower.includes("plus")) return "PLUS";
  if (lower.includes("pro")) return "PRO";
  return null;
}

function parseAmountFromPrice(price: string) {
  const cleaned = price.replace(/,/g, "");
  const match = cleaned.match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const num = Number(match[0]);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num);
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, emailVerified: true, plan: true },
  });

  if (!me?.emailVerified) {
    return NextResponse.json({ error: "Email not verified" }, { status: 403 });
  }
  if (!me.email) return NextResponse.json({ error: "Missing email" }, { status: 400 });

  if (me.plan === "PRO" && parsed.data.plan === "PLUS") {
    return NextResponse.json({ error: "Downgrade not supported" }, { status: 400 });
  }

  const pricing = await prisma.pricingPlan.findMany({ where: { isActive: true } });
  const match = pricing.find((p) => (p.planKey ?? mapPlanName(p.name)) === parsed.data.plan);

  if (!match?.paystackPlanCode) {
    return NextResponse.json({ error: "Plan not configured" }, { status: 400 });
  }

  const amountNgn = match.amountNgn ?? parseAmountFromPrice(match.price);
  if (!amountNgn || amountNgn <= 0) {
    return NextResponse.json({ error: "Plan amount missing" }, { status: 400 });
  }

  const appUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  const callbackUrl = process.env.PAYSTACK_CALLBACK_URL || `${appUrl}/account/upgrade/success`;
  const channels = (process.env.PAYSTACK_SUB_CHANNELS || "card")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  const payload = {
    email: me.email,
    plan: match.paystackPlanCode,
    amount: amountNgn * 100,
    currency: "NGN",
    channels,
    callback_url: callbackUrl,
    metadata: {
      userId: session.user.id,
      planKey: parsed.data.plan,
    },
  };

  const data = await paystackRequest<{ status: boolean; data: { authorization_url: string } }>(
    "/transaction/initialize",
    { method: "POST", body: payload }
  );

  return NextResponse.json({ authorization_url: data.data.authorization_url });
}
