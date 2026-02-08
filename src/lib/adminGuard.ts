import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      ok: false as const,
      status: 401,
      reason: "unauthorized" as const,
      redirectTo: "/admin/login",
    };
  }

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true, emailVerified: true },
  });

  if (!me?.emailVerified) {
    return {
      ok: false as const,
      status: 403,
      reason: "unverified" as const,
      redirectTo: "/verify-required",
    };
  }
  if (!me?.isAdmin) {
    return {
      ok: false as const,
      status: 403,
      reason: "forbidden" as const,
      redirectTo: "/admin/not-authorized",
    };
  }
  return { ok: true as const, userId: session.user.id };
}
