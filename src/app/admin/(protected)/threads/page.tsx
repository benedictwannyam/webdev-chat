import Link from "next/link";

type ThreadRow = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  user: { email: string | null; name: string | null } | null;
  messageCount: number;
  usage30d: { calls: number; tokens: number; cost: number };
};

export default async function AdminThreadsPage({
  searchParams,
}: {
  searchParams?: { q?: string };
}) {
  const q = (searchParams?.q ?? "").trim();
  const base = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const res = await fetch(`${base}/api/admin/threads?q=${encodeURIComponent(q)}`, {
    cache: "no-store",
  });
  const data = await res.json();
  const threads: ThreadRow[] = data.threads ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Threads</h1>
          <p className="text-sm text-zinc-500">Search and inspect conversation threads.</p>
        </div>
        <form className="flex items-center gap-2" method="GET">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search title or user..."
            className="w-60 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none"
          />
          <button className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900">
            Search
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-3 bg-zinc-900/40 px-4 py-3 text-xs uppercase tracking-wide text-zinc-500">
          <div>Thread</div>
          <div>Messages</div>
          <div>Calls (30d)</div>
          <div>Tokens (30d)</div>
          <div>Updated</div>
        </div>
        <div className="divide-y divide-zinc-800">
          {threads.map((t) => (
            <div
              key={t.id}
              className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-3 text-sm"
            >
              <div className="min-w-0">
                <Link
                  href={`/admin/threads/${t.id}`}
                  className="truncate font-medium underline underline-offset-4"
                >
                  {t.title}
                </Link>
                <div className="text-xs text-zinc-500">
                  {t.user?.email ?? t.user?.name ?? "Unknown user"}
                </div>
              </div>
              <div>{t.messageCount.toLocaleString()}</div>
              <div>{t.usage30d.calls.toLocaleString()}</div>
              <div>{t.usage30d.tokens.toLocaleString()}</div>
              <div className="text-zinc-400">
                {new Date(t.updatedAt).toLocaleDateString()}
              </div>
            </div>
          ))}
          {threads.length === 0 && (
            <div className="px-4 py-6 text-zinc-500">No threads found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
