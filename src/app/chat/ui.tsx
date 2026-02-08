"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Markdown from "@/components/Markdown";
import { signOut } from "next-auth/react";

type Msg = { role: "user" | "assistant"; content: string };
type Thread = { id: string; title: string; updatedAt: string };

type ChatClientProps = {
  initialThreads: Thread[];
};

export default function ChatClient({ initialThreads }: ChatClientProps) {
  const [threads, setThreads] = useState<Thread[]>(initialThreads);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingThreadId, setLoadingThreadId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), [msgs, loading]);

  useEffect(() => {
    refreshThreads();
  }, []);

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter((t) => t.title.toLowerCase().includes(q));
  }, [threads, search]);

  const upsertThread = (next: Thread) => {
    setThreads((prev) => {
      const rest = prev.filter((t) => t.id !== next.id);
      const all = [next, ...rest];
      return all.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
    });
  };

  const touchThread = (id: string, title?: string) => {
    setThreads((prev) => {
      const existing = prev.find((t) => t.id === id);
      const nextTitle = title ?? existing?.title ?? "New chat";
      const next: Thread = { id, title: nextTitle, updatedAt: new Date().toISOString() };
      const rest = prev.filter((t) => t.id !== id);
      return [next, ...rest];
    });
  };

  async function refreshThreads() {
    const res = await fetch("/api/threads", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data?.threads)) setThreads(data.threads);
  }

  async function loadThread(id: string) {
    if (loadingThreadId === id) return;
    setLoadingThreadId(id);
    try {
      const res = await fetch(`/api/threads/${id}`, { cache: "no-store" });
      if (!res.ok) return;

      const data = await res.json();
      if (data?.thread?.id) {
        setThreadId(data.thread.id);
        upsertThread({
          id: data.thread.id,
          title: data.thread.title ?? "New chat",
          updatedAt: data.thread.updatedAt ?? new Date().toISOString(),
        });
      }
      if (Array.isArray(data?.messages)) {
        setMsgs(data.messages.map((m: Msg) => ({ role: m.role, content: m.content })));
      }
      setSidebarOpen(false);
    } finally {
      setLoadingThreadId(null);
    }
  }

  async function createThread() {
    if (loadingThreadId === "new") return;
    setLoadingThreadId("new");
    try {
      const res = await fetch("/api/threads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.thread?.id) {
        setThreadId(data.thread.id);
        setMsgs([]);
        upsertThread({
          id: data.thread.id,
          title: data.thread.title ?? "New chat",
          updatedAt: data.thread.updatedAt ?? new Date().toISOString(),
        });
      }
      setSidebarOpen(false);
    } finally {
      setLoadingThreadId(null);
    }
  }

  async function deleteThread(id: string) {
    if (!confirm("Delete this thread?")) return;
    const res = await fetch(`/api/threads/${id}`, { method: "DELETE" });
    if (!res.ok) return;
    setThreads((prev) => prev.filter((t) => t.id !== id));
    if (threadId === id) {
      setThreadId(null);
      setMsgs([]);
    }
  }

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMsgs((m) => [...m, { role: "user", content: text }, { role: "assistant", content: "" }]);
    setLoading(true);

    if (threadId) touchThread(threadId);

    console.log("sending:", { threadId, text });
    let res: Response;
    try {
      const payload = threadId ? { threadId, message: text } : { message: text };
      res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      setMsgs((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "assistant", content: "Network error. Try again." };
        return copy;
      });
      setLoading(false);
      return;
    }
    console.log("chat status:", res.status, "content-type:", res.headers.get("content-type"));

    const optimisticTitle = text.slice(0, 48);

    const handleThreadMeta = (id: string) => {
      setThreadId(id);
      touchThread(id, optimisticTitle);
    };

    if (!res.ok) {
      const raw = await res.text().catch(() => "");
      setMsgs((m) => {
        const copy = [...m];
        copy[copy.length - 1] = {
          role: "assistant",
          content: raw ? `Error ${res.status}: ${raw}` : `Error ${res.status}`,
        };
        return copy;
      });
      setLoading(false);
      return;
    }

    // Non-stream refusal path (JSON)
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const data = await res.json();
      if (data?.threadId) handleThreadMeta(data.threadId);
      setMsgs((m) => {
        const copy = [...m];
        copy[copy.length - 1] = {
          role: "assistant",
          content: data.text ?? data.error ?? "...",
        };
        return copy;
      });
      setLoading(false);
      await refreshThreads();
      return;
    }

    // SSE stream path
    const reader = res.body?.getReader();
    if (!reader) {
      setLoading(false);
      return;
    }

    const decoder = new TextDecoder();
    let buffer = "";

    const updateLastAssistant = (delta: string) => {
      setMsgs((m) => {
        const copy = [...m];
        const last = copy[copy.length - 1];
        copy[copy.length - 1] = { ...last, content: (last.content || "") + delta };
        return copy;
      });
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() || "";

      for (const chunk of parts) {
        const lines = chunk.split("\n");
        const eventLine = lines.find((l) => l.startsWith("event: "));
        const dataLine = lines.find((l) => l.startsWith("data: "));
        const ev = eventLine?.slice(7).trim();
        const dataStr = dataLine?.slice(6) ?? "{}";

        try {
          const data = JSON.parse(dataStr);
          if (ev === "meta" && data.threadId) handleThreadMeta(data.threadId);
          if (ev === "delta" && data.delta) updateLastAssistant(data.delta);
          if (ev === "done") setLoading(false);
          if (ev === "error") {
            setMsgs((m) => {
              const copy = [...m];
              copy[copy.length - 1] = {
                role: "assistant",
                content: data?.error ?? "Error",
              };
              return copy;
            });
            setLoading(false);
          }
        } catch {
          // ignore parse errors
        }
      }
    }

    setLoading(false);
    await refreshThreads();
  }

  const activeTitle =
    threads.find((t) => t.id === threadId)?.title ?? (threadId ? "Chat" : "New chat");

  const renderSidebar = (showClose: boolean) => (
    <aside className="w-full shrink-0 rounded-2xl border border-zinc-800 bg-zinc-900/30 p-3 md:w-72">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-wide text-zinc-200">Threads</h2>
        <div className="flex items-center gap-2">
          {showClose ? (
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg border border-zinc-700 px-2 py-1 text-xs text-zinc-200"
            >
              Close
            </button>
          ) : null}
          <button
            onClick={createThread}
            className="rounded-lg bg-zinc-200 px-2 py-1 text-xs font-medium text-zinc-950"
          >
            New
          </button>
        </div>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search threads..."
        className="mt-3 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none placeholder:text-zinc-600"
      />

      <div className="mt-3 space-y-2">
        {filteredThreads.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 p-3 text-xs text-zinc-500">
            {threads.length === 0 ? "No threads yet." : "No matches."}
          </div>
        ) : (
          filteredThreads.map((t) => {
            const active = t.id === threadId;
            const busy = loadingThreadId === t.id;
            return (
              <div
                key={t.id}
                className={[
                  "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm transition",
                  active
                    ? "border-zinc-700 bg-zinc-800 text-zinc-100"
                    : "border-zinc-900/80 bg-zinc-900/40 text-zinc-300 hover:bg-zinc-800/70",
                ].join(" ")}
              >
                <button
                  onClick={() => loadThread(t.id)}
                  disabled={busy}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="truncate font-medium">{t.title || "New chat"}</div>
                  <div className="mt-1 text-xs text-zinc-500">{busy ? "Loading..." : " "}</div>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteThread(t.id);
                  }}
                  className="rounded-lg border border-zinc-800 px-2 py-1 text-xs text-zinc-400 hover:text-zinc-200"
                  aria-label="Delete thread"
                >
                  Delete
                </button>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-6xl p-4">
        <div className="mb-3 flex items-center justify-between md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm"
          >
            Menu
          </button>
          <div className="text-sm text-zinc-400">Threads</div>
        </div>

        <div className="flex flex-col gap-4 md:flex-row">
          <div className="hidden md:block">{renderSidebar(false)}</div>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="py-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-semibold">WebDevGPT</h1>
                  <p className="text-sm text-zinc-400">{activeTitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href="/account/upgrade"
                    className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
                  >
                    Upgrade
                  </a>
                  <button
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </header>

            <main className="flex-1 space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
              {msgs.length === 0 ? (
                <div className="text-zinc-400">
                  {threadId ? "Start chatting in this thread." : "Select or create a thread."}
                </div>
              ) : (
                msgs.map((m, i) => {
                  const isAssistant = m.role === "assistant";
                  const isPending = loading && i === msgs.length - 1;
                  return (
                    <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
                      <div
                        className={[
                          "inline-block max-w-[85%] rounded-2xl px-4 py-2 whitespace-pre-wrap md:whitespace-normal",
                          m.role === "user"
                            ? "bg-zinc-200 text-zinc-950"
                            : "bg-zinc-800 text-zinc-100",
                        ].join(" ")}
                      >
                        {isAssistant ? (
                          m.content ? (
                            <Markdown content={m.content} />
                          ) : isPending ? (
                            "..."
                          ) : null
                        ) : (
                          m.content
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </main>

            <footer className="mt-4 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => (e.key === "Enter" ? send() : null)}
                placeholder="Describe your web dev problem..."
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none placeholder:text-zinc-600"
              />
              <button
                onClick={send}
                disabled={loading}
                className="rounded-xl bg-zinc-200 px-5 py-3 font-medium text-zinc-950 disabled:opacity-50"
              >
                Send
              </button>
            </footer>
          </div>
        </div>
      </div>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-80 max-w-[80vw] p-4">
            {renderSidebar(true)}
          </div>
        </div>
      ) : null}
    </div>
  );
}
