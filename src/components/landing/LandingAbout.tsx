export default function LandingAbout() {
  const cards = [
    {
      title: "Strict WebDev-only Answers",
      desc: "No distractions. Only web development solutions - frontend, backend, DB, deployment.",
    },
    {
      title: "Markdown and Code Copy",
      desc: "Clean formatting, highlighted code blocks, and copy buttons for faster workflow.",
    },
    {
      title: "Threads and History",
      desc: "Organized chats like ChatGPT - come back anytime and continue where you stopped.",
    },
    {
      title: "Admin Analytics",
      desc: "Track calls, tokens, cost, top users, top threads and daily trends.",
    },
  ];

  return (
    <section className="bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-2 md:items-start">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">About WEBDEV-CHAT</h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 md:text-base">
              WEBDEV-CHAT is a specialized chat assistant designed to help developers solve web development problems faster.
              It focuses strictly on web dev topics: HTML/CSS/JS, React/Next.js, Node.js, APIs, databases, deployment and performance.
            </p>

            <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5 text-sm text-zinc-300">
              <div className="font-semibold text-zinc-100">Why it is different</div>
              <div className="mt-2 text-zinc-400">
                Instead of answering everything, it stays locked in to web development so replies are more relevant, faster to apply, and cleaner.
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {cards.map((c) => (
              <div key={c.title} className="rounded-3xl border border-zinc-800 bg-zinc-900/30 p-5">
                <div className="text-sm font-semibold text-zinc-100">{c.title}</div>
                <div className="mt-2 text-sm text-zinc-400">{c.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
