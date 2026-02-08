import Link from "next/link";
import { redirect } from "next/navigation";

export default async function AdminThreadPage({ params }: { params: { id: string } }) {
  const base = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const res = await fetch(`${base}/api/admin/threads/${params.id}`, { cache: "no-store" });

  if (!res.ok) redirect("/admin/threads");

  const data = await res.json();
  const thread = data.thread;
  const usage = data.usage;
  const messages = data.messages ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Thread detail</h1>
          <p className="text-sm text-zinc-500">{thread.title}</p>
        </div>
        <Link
          href="/admin/threads"
          className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
        >
          Back to threads
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card title={`Calls (last ${data.windowDays}d)`} value={usage.calls.toLocaleString()} />
        <Card title={`Tokens (last ${data.windowDays}d)`} value={usage.tokens.toLocaleString()} />
        <Card title={`Cost (last ${data.windowDays}d)`} value={`$${Number(usage.cost).toFixed(4)}`} />
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 overflow-hidden">
        <div className="bg-zinc-900/40 px-4 py-3 text-sm font-semibold">Latest messages</div>
        <div className="divide-y divide-zinc-800">
          {messages.map((m: any) => (
            <div key={m.id} className="px-4 py-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <div className="text-xs uppercase tracking-wide text-zinc-500">
                  {m.role}
                </div>
                <div className="text-xs text-zinc-500">
                  {new Date(m.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="mt-2 whitespace-pre-wrap text-zinc-200">
                {m.content}
              </div>
            </div>
          ))}
          {messages.length === 0 && (
            <div className="px-4 py-6 text-zinc-500">No messages found.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
      <div className="text-xs uppercase tracking-wide text-zinc-500">{title}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}
