import PricingClient from "../../PricingClient";
import { prisma } from "@/lib/prisma";

export default async function AdminPricingPage() {
  const plans = await prisma.pricingPlan.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Pricing</h1>
        <p className="text-sm text-zinc-500">Edit landing page pricing cards.</p>
      </div>
      <PricingClient initialPlans={plans} />
    </div>
  );
}
