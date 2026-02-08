import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const PlanSchema = z.object({
  plan: z.enum(["FREE", "PLUS", "PRO"]),
});

const ORDER = ["FREE", "PLUS", "PRO"] as const;

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { plan: true },
  });

  return NextResponse.json({ plan: me?.plan ?? "FREE" });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = PlanSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { plan: true },
  });

  const current = (me?.plan ?? "FREE") as (typeof ORDER)[number];
  const next = parsed.data.plan;

  if (ORDER.indexOf(next) < ORDER.indexOf(current)) {
    return NextResponse.json({ error: "Downgrade not supported" }, { status: 400 });
  }

  if (next === current) {
    return NextResponse.json({ ok: true, plan: current });
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: { plan: next },
    select: { plan: true },
  });

  return NextResponse.json({ ok: true, plan: updated.plan });
}
