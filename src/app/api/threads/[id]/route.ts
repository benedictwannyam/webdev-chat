import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: { id: string } };

export async function GET(_req: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const thread = await prisma.chatThread.findFirst({
    where: { id: params.id, userId: session.user.id },
    select: { id: true, title: true, updatedAt: true },
  });

  if (!thread) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const messages = await prisma.message.findMany({
    where: { threadId: thread.id },
    orderBy: { createdAt: "asc" },
    take: 200,
    select: { id: true, role: true, content: true, createdAt: true },
  });

  return NextResponse.json({
    thread: { ...thread, updatedAt: thread.updatedAt.toISOString() },
    messages: messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}

export async function DELETE(_req: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const thread = await prisma.chatThread.findFirst({
    where: { id: params.id, userId: session.user.id },
    select: { id: true },
  });

  if (!thread) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.chatThread.delete({ where: { id: thread.id } });
  return NextResponse.json({ ok: true });
}
