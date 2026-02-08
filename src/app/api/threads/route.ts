import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const threads = await prisma.chatThread.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, updatedAt: true, createdAt: true },
    take: 50,
  });

  return NextResponse.json({ threads });
}

const CreateSchema = z.object({
  title: z.string().min(1).max(80).optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parsed = CreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const thread = await prisma.chatThread.create({
    data: {
      userId: session.user.id,
      title: parsed.data.title ?? "New chat",
    },
    select: { id: true, title: true, updatedAt: true, createdAt: true },
  });

  return NextResponse.json({ thread });
}
