import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { makeRawToken, hashToken } from "@/lib/tokens";
import { sendPasswordResetEmail } from "@/lib/sendPasswordResetEmail";
import { logSystemError } from "@/lib/systemLog";

const Schema = z.object({ email: z.string().email() });

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function hourKey(d: Date) {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(
    d.getUTCHours()
  )}`;
}

async function enforceResetLimit(email: string) {
  const key = email.toLowerCase().trim();
  const perHour = Number(process.env.RESET_PASSWORD_PER_HOUR ?? 3);
  const bucketKey = hourKey(new Date());

  const row = await prisma.emailRateLimitBucket.upsert({
    where: { emailKey_scope_bucketKey: { emailKey: key, scope: "password_reset_hour", bucketKey } },
    create: { emailKey: key, scope: "password_reset_hour", bucketKey, count: 1 },
    update: { count: { increment: 1 } },
    select: { count: true },
  });

  return row.count <= perHour;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = Schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid email" }, { status: 400 });

    const email = parsed.data.email.toLowerCase().trim();

    const allowed = await enforceResetLimit(email);
    if (!allowed) return NextResponse.json({ ok: true });

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    if (!user) return NextResponse.json({ ok: true });

    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });

    const raw = makeRawToken();
    const tokenHash = hashToken(raw);

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60),
      },
    });

    const appUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
    const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(raw)}`;

    try {
      await sendPasswordResetEmail(user.email!, resetUrl);
    } catch (err) {
      console.error("forgot-password email failed:", err);
      await logSystemError("auth.forgot_password", err, { email });
      // safe response
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "UNKNOWN_ERROR";
    console.error("forgot-password error:", message);
    await logSystemError("auth.forgot_password", err);
    return NextResponse.json({ ok: true });
  }
}
