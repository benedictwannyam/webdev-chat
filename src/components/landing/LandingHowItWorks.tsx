import Link from "next/link";

export default function LandingHowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Create an account",
      desc: "Register in seconds. Verify your email and you are ready.",
    },
    {
      n: "02",
      title: "Ask web dev questions",
      desc: "Frontend, backend, APIs, databases, deployment - web dev only.",
    },
    {
      n: "03",
      title: "Get code you can ship",
      desc: "Clean explanations, best practices, and copy-ready code blocks.",
    },
  ];

  return (
    <section className="bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">How it works</h2>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400 md:text-base">
              WEBDEV-CHAT is built to keep you focused: ask web development questions, get practical answers, ship faster.
            </p>
          </div>
          <Link
            href="/register"
            className="hidden rounded-2xl bg-zinc-200 px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-white md:inline-flex"
          >
            Start now
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-[28px] border border-zinc-800 bg-zinc-900/30 p-6">
              <div className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-950/50 px-3 py-1 text-xs text-zinc-300">
                Step {s.n}
              </div>
              <div className="mt-4 text-lg font-semibold text-zinc-100">{s.title}</div>
              <div className="mt-2 text-sm text-zinc-400">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
