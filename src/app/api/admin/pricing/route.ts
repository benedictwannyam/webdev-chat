import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";

const PlanSchema = z.object({
  name: z.string().min(1),
  price: z.string().min(1),
  note: z.string().optional().nullable(),
  features: z.array(z.string()).default([]),
  ctaLabel: z.string().min(1),
  ctaHref: z.string().min(1),
  highlight: z.boolean().optional().default(false),
  sortOrder: z.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
  planKey: z.enum(["FREE", "PLUS", "PRO"]).optional().nullable(),
  amountNgn: z.number().int().optional().nullable(),
  paystackPlanCode: z.string().optional().nullable(),
  interval: z.string().optional().nullable(),
});

function parseAmountFromPrice(price: string) {
  const cleaned = price.replace(/,/g, "");
  const match = cleaned.match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const num = Number(match[0]);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num);
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin.ok) return NextResponse.json({ error: "Unauthorized" }, { status: admin.status });

  const plans = await prisma.pricingPlan.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return NextResponse.json({ plans });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin.ok) return NextResponse.json({ error: "Unauthorized" }, { status: admin.status });

  const body = await req.json().catch(() => null);
  const parsed = PlanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const amountNgn =
    parsed.data.amountNgn ?? parseAmountFromPrice(parsed.data.price);

  const plan = await prisma.pricingPlan.create({
    data: {
      name: parsed.data.name,
      price: parsed.data.price,
      note: parsed.data.note ?? null,
      features: parsed.data.features,
      ctaLabel: parsed.data.ctaLabel,
      ctaHref: parsed.data.ctaHref,
      highlight: parsed.data.highlight ?? false,
      sortOrder: parsed.data.sortOrder ?? 0,
      isActive: parsed.data.isActive ?? true,
      planKey: parsed.data.planKey ?? null,
      amountNgn,
      paystackPlanCode: parsed.data.paystackPlanCode ?? null,
      interval: parsed.data.interval ?? null,
    },
  });

  return NextResponse.json({ plan });
}
