import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { makeRawToken, hashToken } from "@/lib/tokens";
import { sendVerificationEmail } from "@/lib/sendVerificationEmail";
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

async function enforceEmailResendLimit(email: string) {
  const key = email.toLowerCase().trim();
  const perHour = Number(process.env.RESEND_VERIFY_PER_HOUR ?? 3);
  const bucketKey = hourKey(new Date());

  const row = await prisma.emailRateLimitBucket.upsert({
    where: { emailKey_scope_bucketKey: { emailKey: key, scope: "verify_resend_hour", bucketKey } },
    create: { emailKey: key, scope: "verify_resend_hour", bucketKey, count: 1 },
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

    const allowed = await enforceEmailResendLimit(email);
    if (!allowed) return NextResponse.json({ ok: true });

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, emailVerified: true },
    });

    if (!user || user.emailVerified) return NextResponse.json({ ok: true });

    await prisma.emailVerificationToken.deleteMany({ where: { userId: user.id } });

    const raw = makeRawToken();
    const tokenHash = hashToken(raw);

    await prisma.emailVerificationToken.create({
      data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 86400000) },
    });

    const appUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
    const verifyUrl = `${appUrl}/verify-email?token=${encodeURIComponent(raw)}`;
    try {
      await sendVerificationEmail(user.email!, verifyUrl);
    } catch (err) {
      const message = err instanceof Error ? err.message : "SEND_FAILED";
      console.error("resend-verification failed:", message);
      await logSystemError("auth.resend_verification", err, { email });
      if (message === "SMTP_NOT_CONFIGURED") {
        return NextResponse.json({ error: "SMTP_NOT_CONFIGURED" }, { status: 500 });
      }
      return NextResponse.json({ error: "EMAIL_SEND_FAILED" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "UNKNOWN_ERROR";
    console.error("resend-verification error:", message);
    await logSystemError("auth.resend_verification", err);
    const detail =
      process.env.EMAIL_DEBUG === "true" || process.env.NODE_ENV !== "production" ? message : undefined;
    return NextResponse.json({ error: "RESEND_FAILED", detail }, { status: 500 });
  }
}
