import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import UpgradeClient from "./UpgradeClient";

type PlanKey = "FREE" | "PLUS" | "PRO";

type PlanCard = {
  key: PlanKey;
  name: string;
  price: string;
  note?: string | null;
  features: string[];
  highlight?: boolean;
  paystackPlanCode?: string | null;
};

const DEFAULT_PLANS: Record<PlanKey, PlanCard> = {
  FREE: {
    key: "FREE",
    name: "Free",
    price: "Free",
    note: "Basic access for getting started",
    features: ["WebDev-only answers", "Threads and history", "Markdown and code copy"],
  },
  PLUS: {
    key: "PLUS",
    name: "Plus",
    price: "NGN 0 / mo",
    note: "Higher limits and faster responses",
    features: ["Higher rate limits", "Priority responses", "Full history"],
    highlight: true,
  },
  PRO: {
    key: "PRO",
    name: "Pro",
    price: "NGN 0 / mo",
    note: "Best for heavy daily usage",
    features: ["Highest limits", "Priority support", "Advanced analytics access"],
  },
};

function mapPlanName(name: string): PlanKey | null {
  const lower = name.toLowerCase();
  if (lower.includes("free") || lower.includes("starter")) return "FREE";
  if (lower.includes("plus")) return "PLUS";
  if (lower.includes("pro")) return "PRO";
  return null;
}

export default async function UpgradePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      plan: true,
      emailVerified: true,
      subscriptionStatus: true,
      paystackSubscriptionCode: true,
      planExpiresAt: true,
    },
  });

  if (!me?.emailVerified) redirect("/verify-required");

  const pricing = await prisma.pricingPlan.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const planMap = new Map<PlanKey, PlanCard>();
  for (const p of pricing) {
    const key = (p.planKey as PlanKey | null) ?? mapPlanName(p.name);
    if (!key) continue;
    planMap.set(key, {
      key,
      name: p.name,
      price: p.price,
      note: p.note,
      features: p.features ?? [],
      highlight: p.highlight,
      paystackPlanCode: p.paystackPlanCode,
    });
  }

  const plans: PlanCard[] = (Object.keys(DEFAULT_PLANS) as PlanKey[]).map((k) => {
    return planMap.get(k) ?? DEFAULT_PLANS[k];
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 py-12 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Upgrade your plan</h1>
            <p className="text-sm text-zinc-400">
              Choose the plan that matches your usage. Your limits update immediately.
            </p>
          </div>
          <Link
            href="/chat"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
          >
            Back to chat
          </Link>
        </div>

        <UpgradeClient
          currentPlan={(me?.plan ?? "FREE") as PlanKey}
          plans={plans}
          subscription={{
            status: me?.subscriptionStatus ?? null,
            code: me?.paystackSubscriptionCode ?? null,
            expiresAt: me?.planExpiresAt ?? null,
          }}
        />
      </div>
    </div>
  );
}
