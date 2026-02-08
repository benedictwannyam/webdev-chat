import Link from "next/link";

export default function NotAuthorizedPage() {
  return (
    <div className="mx-auto max-w-xl py-14">
      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/30 p-8">
        <h1 className="text-2xl font-semibold">Access denied</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Your account is signed in, but it does not have admin permissions.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/chat"
            className="rounded-2xl bg-zinc-200 px-6 py-3 font-semibold text-zinc-950"
          >
            Go to chat
          </Link>
          <Link
            href="/"
            className="rounded-2xl border border-zinc-800 bg-zinc-950 px-6 py-3 text-zinc-300 hover:bg-zinc-900"
          >
            Back to site
          </Link>
        </div>

        <div className="mt-6 text-xs text-zinc-500">
          If you believe you should have access, ask the administrator to enable{" "}
          <code className="rounded bg-zinc-950/60 px-1">isAdmin</code> on your user record.
        </div>
      </div>
    </div>
  );
}
