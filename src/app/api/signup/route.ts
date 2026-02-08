import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { makeRawToken, hashToken } from "@/lib/tokens";
import { sendVerificationEmail } from "@/lib/sendVerificationEmail";
import { logSystemError } from "@/lib/systemLog";

const Schema = z.object({
  name: z.string().min(1).max(80).optional(),
  email: z.string().email(),
  password: z.string().min(8).max(200),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase().trim();

  const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (exists) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { name, email: normalizedEmail, passwordHash, emailVerified: null },
    select: { id: true, email: true },
  });

  const raw = makeRawToken();
  const tokenHash = hashToken(raw);

  await prisma.emailVerificationToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    },
  });

  const appUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  const verifyUrl = `${appUrl}/verify-email?token=${encodeURIComponent(raw)}`;

  try {
    await sendVerificationEmail(user.email!, verifyUrl);
  } catch (err) {
    const message = err instanceof Error ? err.message : "EMAIL_SEND_FAILED";
    console.error("signup verification email failed:", message);
    await logSystemError("auth.signup", err, { email: normalizedEmail });
    try {
      await prisma.$transaction([
        prisma.emailVerificationToken.deleteMany({ where: { userId: user.id } }),
        prisma.user.delete({ where: { id: user.id } }),
      ]);
    } catch (cleanupErr) {
      console.error("signup cleanup failed:", cleanupErr);
      await logSystemError("auth.signup.cleanup", cleanupErr);
    }
    return NextResponse.json({ error: "EMAIL_SEND_FAILED" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, requiresEmailVerification: true });
}
