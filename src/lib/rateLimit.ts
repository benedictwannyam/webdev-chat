import { prisma } from "@/lib/prisma";

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function minuteKey(d: Date) {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(
    d.getUTCHours()
  )}:${pad(d.getUTCMinutes())}`;
}

function dayKey(d: Date) {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export async function enforceRateLimit(userId: string) {
  const now = new Date();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true, isAdmin: true, planExpiresAt: true, subscriptionStatus: true },
  });

  if (user?.isAdmin) {
    return { ok: true, status: 200, message: "OK" };
  }

  let plan = (user?.plan ?? "FREE").toString();

  if (user?.planExpiresAt && user.planExpiresAt.getTime() < now.getTime() && plan !== "FREE") {
    await prisma.user.update({
      where: { id: userId },
      data: {
        plan: "FREE",
        subscriptionStatus: "expired",
        planExpiresAt: null,
      },
    });
    plan = "FREE";
  }

  const perMinute =
    plan === "PRO"
      ? Number(process.env.PRO_RATE_LIMIT_PER_MINUTE ?? 60)
      : plan === "PLUS"
        ? Number(process.env.PLUS_RATE_LIMIT_PER_MINUTE ?? 30)
        : Number(process.env.FREE_RATE_LIMIT_PER_MINUTE ?? process.env.RATE_LIMIT_PER_MINUTE ?? 10);

  const perDay =
    plan === "PRO"
      ? Number(process.env.PRO_RATE_LIMIT_PER_DAY ?? 2000)
      : plan === "PLUS"
        ? Number(process.env.PLUS_RATE_LIMIT_PER_DAY ?? 800)
        : Number(process.env.FREE_RATE_LIMIT_PER_DAY ?? process.env.RATE_LIMIT_PER_DAY ?? 200);

  const minKey = minuteKey(now);
  const dKey = dayKey(now);

  const [minute, day] = await prisma.$transaction([
    prisma.rateLimitBucket.upsert({
      where: { userId_scope_bucketKey: { userId, scope: "minute", bucketKey: minKey } },
      create: { userId, scope: "minute", bucketKey: minKey, count: 1 },
      update: { count: { increment: 1 } },
      select: { count: true },
    }),
    prisma.rateLimitBucket.upsert({
      where: { userId_scope_bucketKey: { userId, scope: "day", bucketKey: dKey } },
      create: { userId, scope: "day", bucketKey: dKey, count: 1 },
      update: { count: { increment: 1 } },
      select: { count: true },
    }),
  ]);

  if (minute.count > perMinute) {
    return { ok: false, status: 429, message: "Rate limit exceeded (per minute). Try again soon." };
  }
  if (day.count > perDay) {
    return { ok: false, status: 429, message: "Daily limit reached. Try again tomorrow." };
  }

  return { ok: true, status: 200, message: "OK" };
}
