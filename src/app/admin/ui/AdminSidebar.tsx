"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/usage", label: "Usage analytics" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/threads", label: "Threads" },
  { href: "/admin/pricing", label: "Pricing" },
  { href: "/admin/settings", label: "System settings" },
  { href: "/admin/logs", label: "Logs and errors" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full md:max-w-[220px] shrink-0">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-3">
        <div className="px-2 pb-2 text-xs uppercase tracking-wide text-zinc-500">Navigation</div>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "rounded-xl px-3 py-2 text-sm transition",
                  active
                    ? "bg-zinc-200 text-zinc-950"
                    : "text-zinc-300 hover:bg-zinc-900",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
