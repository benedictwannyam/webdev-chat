import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export type SystemLogLevel = "info" | "warn" | "error";

export async function logSystem(
  level: SystemLogLevel,
  source: string,
  message: string,
  meta?: Prisma.JsonValue
) {
  try {
    await prisma.systemLog.create({
      data: {
        level,
        source,
        message,
        meta: meta ?? null,
      },
    });
  } catch {
    // avoid cascading failures when logging
  }
}

export async function logSystemError(source: string, err: unknown, meta?: Prisma.JsonValue) {
  const message = err instanceof Error ? err.message : String(err ?? "Unknown error");
  await logSystem("error", source, message, meta);
}
