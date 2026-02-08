import Link from "next/link";

type UserRow = {
  id: string;
  email: string | null;
  name: string | null;
  isAdmin: boolean;
  plan: "FREE" | "PLUS" | "PRO";
  emailVerified: string | null;
  subscriptionStatus: string | null;
  subscriptionUpdatedAt: string | null;
  createdAt: string;
  usage30d: {
    calls: number;
    tokens: number;
    cost: number;
    lastActiveAt: string | null;
  };
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams?: { q?: string };
}) {
  const q = (searchParams?.q ?? "").trim();
  const base = process.env.NEXTAUTH_URL || "http://localhost:3000";

  const res = await fetch(`${base}/api/admin/users?q=${encodeURIComponent(q)}`, {
    cache: "no-store",
  });
  const data = await res.json();
  const users: UserRow[] = data.users ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Users</h1>
          <p className="text-sm text-zinc-500">Search and review user activity (last 30 days).</p>
        </div>
        <form className="flex items-center gap-2" method="GET">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search email or name..."
            className="w-60 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none"
          />
          <button className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900">
            Search
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_1fr] gap-3 bg-zinc-900/40 px-4 py-3 text-xs uppercase tracking-wide text-zinc-500">
          <div>User</div>
          <div>Verified</div>
          <div>Plan</div>
          <div>Billing</div>
          <div>Calls (30d)</div>
          <div>Tokens (30d)</div>
          <div>Last active</div>
        </div>
        <div className="divide-y divide-zinc-800">
          {users.map((u) => (
            <div
              key={u.id}
              className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-3 text-sm"
            >
              <div className="min-w-0">
                <Link
                  href={`/admin/users/${u.id}`}
                  className="truncate font-medium underline underline-offset-4"
                >
                  {u.email ?? u.name ?? u.id}
                </Link>
                <div className="text-xs text-zinc-500">
                  {u.isAdmin ? "Admin" : "User"} • Joined {new Date(u.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className="text-zinc-300">
                {u.emailVerified ? "Yes" : "No"}
              </div>
              <div className="text-zinc-300">{u.plan}</div>
              <div className="text-zinc-300">
                {u.subscriptionStatus ?? "—"}
              </div>
              <div>{u.usage30d.calls.toLocaleString()}</div>
              <div>{u.usage30d.tokens.toLocaleString()}</div>
              <div className="text-zinc-400">
                {u.usage30d.lastActiveAt
                  ? new Date(u.usage30d.lastActiveAt).toLocaleDateString()
                  : "—"}
              </div>
            </div>
          ))}
          {users.length === 0 && <div className="px-4 py-6 text-zinc-500">No users found.</div>}
        </div>
      </div>
    </div>
  );
}
