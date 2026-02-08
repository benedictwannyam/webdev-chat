import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export default async function BillingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { plan: true, emailVerified: true },
  });

  if (!me?.emailVerified) redirect("/verify-required");

  const events = await prisma.billingEvent.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-5xl px-4 py-12 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Billing history</h1>
            <p className="text-sm text-zinc-400">
              Plan: <span className="text-zinc-100 font-semibold">{me?.plan ?? "FREE"}</span>
            </p>
          </div>
          <Link
            href="/account/upgrade"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
          >
            Manage plan
          </Link>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
          <div className="grid grid-cols-[1fr_1fr_1fr_1fr] gap-3 bg-zinc-900/40 px-4 py-3 text-xs uppercase tracking-wide text-zinc-500">
            <div>Date</div>
            <div>Event</div>
            <div>Status</div>
            <div>Amount (NGN)</div>
          </div>
          <div className="divide-y divide-zinc-800">
            {events.map((ev) => (
              <div key={ev.id} className="grid grid-cols-[1fr_1fr_1fr_1fr] gap-3 px-4 py-3 text-sm">
                <div className="text-zinc-400">{ev.createdAt.toLocaleString()}</div>
                <div className="text-zinc-200">{ev.event}</div>
                <div className="text-zinc-300">{ev.status ?? "-"}</div>
                <div>{ev.amountNgn ? `NGN ${ev.amountNgn.toLocaleString()}` : "-"}</div>
              </div>
            ))}
            {events.length === 0 && (
              <div className="px-4 py-6 text-zinc-500">No billing history yet.</div>
            )}
          </div>
        </div>

        <div className="text-xs text-zinc-500">
          Billing events appear after Paystack confirms payments.
        </div>
      </div>
    </div>
  );
}
