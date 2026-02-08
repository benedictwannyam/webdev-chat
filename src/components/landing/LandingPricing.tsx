import Link from "next/link";
import { prisma } from "@/lib/prisma";

type Plan = {
  name: string;
  price: string;
  note?: string | null;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  highlight?: boolean;
};

const fallbackPlans: Plan[] = [
  {
    name: "Starter",
    price: "Free",
    note: "For testing and early access",
    features: ["WebDev-only answers", "Threads and history", "Markdown and code copy"],
    ctaLabel: "Create account",
    ctaHref: "/register",
    highlight: false,
  },
  {
    name: "Pro",
    price: "NGN - / mo",
    note: "Best for daily developers",
    features: [
      "Faster responses",
      "Higher limits",
      "File upload (coming)",
      "Advanced debugging mode (coming)",
    ],
    ctaLabel: "Get started",
    ctaHref: "/register",
    highlight: true,
  },
  {
    name: "Team",
    price: "Custom",
    note: "For schools and dev teams",
    features: ["Shared workspace", "Admin analytics", "Custom limits", "Priority support"],
    ctaLabel: "Contact admin",
    ctaHref: "/register",
    highlight: false,
  },
];

export default async function LandingPricing() {
  const plans = await prisma.pricingPlan.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const data: Plan[] = plans.length
    ? plans.map((p) => ({
        name: p.name,
        price: p.price,
        note: p.note,
        features: p.features ?? [],
        ctaLabel: p.ctaLabel,
        ctaHref: p.ctaHref,
        highlight: p.highlight,
      }))
    : fallbackPlans;

  return (
    <section className="bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-[28px] border border-zinc-800 bg-zinc-900/30 p-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold md:text-3xl">Pricing</h2>
              <p className="mt-2 max-w-2xl text-sm text-zinc-400 md:text-base">
                Start free. Upgrade when you are ready. (You can edit prices in the database.)
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {data.map((p) => (
              <div
                key={p.name}
                className={[
                  "rounded-[26px] border p-6",
                  p.highlight
                    ? "border-white/20 bg-zinc-950/70 shadow-xl"
                    : "border-zinc-800 bg-zinc-950/40",
                ].join(" ")}
              >
                {p.highlight && (
                  <div className="inline-flex rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-zinc-200">
                    Recommended
                  </div>
                )}

                <div className="mt-3 text-lg font-semibold text-zinc-100">{p.name}</div>
                <div className="mt-2 text-3xl font-extrabold text-white">{p.price}</div>
                {p.note ? <div className="mt-1 text-sm text-zinc-400">{p.note}</div> : null}

                <ul className="mt-5 space-y-2 text-sm text-zinc-300">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="mt-1 inline-block h-2 w-2 rounded-full bg-zinc-200" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={p.ctaHref}
                  className={[
                    "mt-6 inline-flex w-full items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold",
                    p.highlight
                      ? "bg-zinc-200 text-zinc-950 hover:bg-white"
                      : "border border-zinc-800 bg-zinc-950 text-zinc-200 hover:bg-zinc-900",
                  ].join(" ")}
                >
                  {p.ctaLabel}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
