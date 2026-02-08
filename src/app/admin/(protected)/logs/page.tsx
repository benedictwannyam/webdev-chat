import Link from "next/link";

type LogRow = {
  id: string;
  level: string;
  source: string;
  message: string;
  meta: any;
  createdAt: string;
};

const LEVELS = ["all", "error", "warn", "info"] as const;

export default async function AdminLogsPage({
  searchParams,
}: {
  searchParams?: { q?: string; level?: string };
}) {
  const q = (searchParams?.q ?? "").trim();
  const level = (searchParams?.level ?? "all").toLowerCase();
  const base = process.env.NEXTAUTH_URL || "http://localhost:3000";

  const url = new URL(`${base}/api/admin/logs`);
  if (q) url.searchParams.set("q", q);
  if (level && level !== "all") url.searchParams.set("level", level);

  const res = await fetch(url.toString(), { cache: "no-store" });
  const data = await res.json();
  const logs: LogRow[] = data.logs ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Logs and errors</h1>
          <p className="text-sm text-zinc-500">Latest system events and failures.</p>
        </div>
        <form className="flex items-center gap-2" method="GET">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search message or source..."
            className="w-64 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none"
          />
          <button className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-900">
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        {LEVELS.map((lvl) => (
          <Link
            key={lvl}
            href={`/admin/logs?level=${lvl}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            className={[
              "rounded-xl border px-3 py-2 text-xs",
              lvl === level
                ? "border-zinc-600 bg-zinc-200 text-zinc-950"
                : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-900",
            ].join(" ")}
          >
            {lvl}
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
        <div className="grid grid-cols-[1fr_1fr_2fr_2fr] gap-3 bg-zinc-900/40 px-4 py-3 text-xs uppercase tracking-wide text-zinc-500">
          <div>Time</div>
          <div>Level</div>
          <div>Source</div>
          <div>Message</div>
        </div>
        <div className="divide-y divide-zinc-800">
          {logs.map((log) => (
            <div
              key={log.id}
              className="grid grid-cols-[1fr_1fr_2fr_2fr] gap-3 px-4 py-3 text-sm"
            >
              <div className="text-zinc-400">{new Date(log.createdAt).toLocaleString()}</div>
              <div className="capitalize">{log.level}</div>
              <div className="text-zinc-300">{log.source}</div>
              <div className="text-zinc-200">
                {log.message}
                {log.meta ? (
                  <div className="mt-1 text-xs text-zinc-500">
                    {truncate(JSON.stringify(log.meta), 160)}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
          {logs.length === 0 && <div className="px-4 py-6 text-zinc-500">No logs.</div>}
        </div>
      </div>
    </div>
  );
}

function truncate(input: string, max: number) {
  if (input.length <= max) return input;
  return `${input.slice(0, max)}...`;
}
