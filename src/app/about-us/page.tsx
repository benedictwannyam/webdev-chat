import Link from "next/link";

export default function AboutUsPage() {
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
              <div className="text-xs text-zinc-400">Web development only assistant</div>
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
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">About WEBDEV-CHAT</h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 md:text-base">
              WEBDEV-CHAT is a focused assistant built for web developers who want clear,
              practical answers without noise. It is designed to help you solve HTML, CSS,
              JavaScript, React, Next.js, Node, APIs, databases, deployment, and performance
              issues fast.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 md:text-base">
              Instead of trying to answer everything, WEBDEV-CHAT stays locked to web
              development. That means fewer distractions, faster solutions, and responses
              that are easier to copy into real projects.
            </p>
          </div>

          <div className="grid gap-4">
            <InfoCard
              title="Strict web dev focus"
              desc="Only web development topics are allowed, so replies stay relevant and useful."
            />
            <InfoCard
              title="Production-first answers"
              desc="Clean explanations, best practices, and code that ships."
            />
            <InfoCard
              title="Built for speed"
              desc="Streaming responses, markdown formatting, and code copy tools."
            />
          </div>
        </div>

        <div className="mt-10 rounded-3xl border border-zinc-800 bg-zinc-900/30 p-6">
          <div className="text-sm font-semibold text-zinc-100">Our mission</div>
          <p className="mt-2 text-sm text-zinc-400 md:text-base">
            Help developers build and deploy web applications faster with a strict,
            high-signal assistant tailored to modern web stacks.
          </p>
        </div>
      </main>
    </div>
  );
}

function InfoCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900/30 p-5">
      <div className="text-sm font-semibold text-zinc-100">{title}</div>
      <div className="mt-2 text-sm text-zinc-400">{desc}</div>
    </div>
  );
}
