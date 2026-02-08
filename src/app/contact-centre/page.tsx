import Link from "next/link";

const contacts = [
  {
    label: "Email",
    value: "chatwithcrowntech@gmail.com",
    href: "mailto:chatwithcrowntech@gmail.com",
  },
  {
    label: "WhatsApp",
    value: "07071776526",
    href: "tel:07071776526",
  },
  {
    label: "Customer Service",
    value: "09073388540",
    href: "tel:09073388540",
  },
];

export default function ContactCentrePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-zinc-200 text-zinc-950 font-black">
              W
            </div>
            <div>
              <div className="text-sm font-semibold">WEBDEV-CHAT</div>
              <div className="text-xs text-zinc-400">Contact centre</div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-zinc-200 hover:bg-white/10"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-white"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-14">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">Contact Centre</h1>
            <p className="mt-3 text-sm text-zinc-400 md:text-base">
              Need help with your account or WEBDEV-CHAT? Reach us using any of the
              channels below.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
          >
            Back to home
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {contacts.map((c) => (
            <a
              key={c.label}
              href={c.href}
              className="rounded-3xl border border-zinc-800 bg-zinc-900/30 p-6 hover:border-zinc-700"
            >
              <div className="text-xs uppercase tracking-wide text-zinc-500">{c.label}</div>
              <div className="mt-2 text-lg font-semibold text-zinc-100">{c.value}</div>
              <div className="mt-1 text-xs text-zinc-500">Tap to contact</div>
            </a>
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-zinc-800 bg-zinc-900/30 p-6 text-sm text-zinc-400">
          Response times vary by channel. Email is best for detailed requests.
        </div>
      </main>
    </div>
  );
}
