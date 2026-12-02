"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ChatMessage, ChatSessionRow } from "@/lib/types";
import { Sidebar, type SopSummary } from "./sidebar";
import { MessageView, ThinkingView } from "./message";
import { Composer } from "./composer";

const SUGGESTIONS = [
  "Can a guest bring a dog to the Harbor Loft?",
  "The door code isn't working. What do I do?",
  "Where does a guest park at Bellview Tower?",
  "How fast do we refund a damage deposit?",
];

type Props = {
  email: string;
  sessions: ChatSessionRow[];
  sessionId: string | null;
  initialMessages: ChatMessage[];
  sops: SopSummary[];
};

export function ChatApp({ email, sessions: initialSessions, sessionId: initialSessionId, initialMessages, sops }: Props) {
  const router = useRouter();
  const [sessions, setSessions] = useState(initialSessions);
  const [sessionId, setSessionId] = useState(initialSessionId);
  const [messages, setMessages] = useState(initialMessages);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: messages.length > initialMessages.length ? "smooth" : "auto" });
  }, [messages.length, busy, initialMessages.length]);

  async function ask(question: string) {
    if (busy) return;
    setError(null);
    setBusy(true);
    const temp: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: question,
      status: null,
      sources: [],
      created_at: new Date().toISOString(),
    };
    setMessages((m) => [...m, temp]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId, question }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      const data = await res.json();

      if (data.session) {
        setSessions((s) => [data.session, ...s]);
        window.history.replaceState(null, "", `/c/${data.session.id}`);
      }
      if (data.sessionId) {
        setSessionId(data.sessionId);
        setSessions((s) => {
          const hit = s.find((x) => x.id === data.sessionId);
          if (!hit) return s;
          return [{ ...hit, updated_at: new Date().toISOString() }, ...s.filter((x) => x.id !== data.sessionId)];
        });
      }

      if (!res.ok) {
        setMessages((m) => m.map((x) => (x.id === temp.id ? { ...(data.userMessage ?? x), failed: true } : x)));
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setMessages((m) => [...m.filter((x) => x.id !== temp.id), data.userMessage, data.assistantMessage]);
    } catch {
      setMessages((m) => m.map((x) => (x.id === temp.id ? { ...x, failed: true } : x)));
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteSession(id: string) {
    const res = await fetch(`/api/sessions/${id}`, { method: "DELETE" });
    if (!res.ok) return;
    setSessions((s) => s.filter((x) => x.id !== id));
    if (id === sessionId) router.push("/");
  }

  const empty = messages.length === 0;

  return (
    <div className="flex h-full">
      <Sidebar
        email={email}
        sessions={sessions}
        activeId={sessionId}
        sops={sops}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onDelete={deleteSession}
      />

      <main className="relative flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <div className="flex items-center gap-3 px-4 pt-4 md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open chats"
            className="glass grid h-10 w-10 place-items-center rounded-full text-ink-soft"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 7h16M4 12h10M4 17h16" />
            </svg>
          </button>
          <span className="text-sm font-medium text-ink-soft">Harbor &amp; Pine SOPs</span>
        </div>

        <div ref={scrollRef} className="scroll-soft flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[760px] px-4 pb-48 pt-10 sm:px-6 md:pt-16">
            {empty ? (
              <EmptyState onPick={ask} sopCount={sops.length} />
            ) : (
              <div className="space-y-7">
                {messages.map((m) => (
                  <MessageView key={m.id} message={m} />
                ))}
                {busy && <ThinkingView />}
              </div>
            )}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0">
          <div className="pointer-events-auto mx-auto w-full max-w-[760px] px-4 pb-5 sm:px-6 sm:pb-7">
            {error && (
              <p role="alert" className="mb-3 rounded-2xl bg-rose-500/15 px-4 py-2.5 text-sm text-rose-100 ring-1 ring-rose-300/20 backdrop-blur">
                {error}
              </p>
            )}
            <Composer disabled={busy} onSend={ask} autoFocus />
            <p className="mt-2.5 text-center text-[11.5px] font-medium text-white/80 [text-shadow:0_1px_8px_rgba(10,16,40,0.6)]">
              Answers come only from the SOPs. Always check the source before replying to a guest.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

function EmptyState({ onPick, sopCount }: { onPick: (q: string) => void; sopCount: number }) {
  return (
    <div className="flex min-h-[52vh] flex-col justify-center rise-in">
      <h1 className="text-[34px] font-semibold leading-tight tracking-tight sm:text-[44px]">
        <span className="bg-gradient-to-r from-[#dbe8ff] via-[#a9c1ff] to-[#8b7dff] bg-clip-text text-transparent">Hi there.</span>
        <br />
        <span className="text-white/45">What do you need to know?</span>
      </h1>
      <p className="mt-4 max-w-[520px] text-[15px] leading-relaxed text-ink-soft">
        Ask in plain English. You get a short answer taken only from the {sopCount} Harbor &amp; Pine SOPs, with the SOP and
        section it came from.
      </p>
      <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
        {SUGGESTIONS.map((s, i) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            className="glass group rounded-2xl px-4 py-3.5 text-left text-[14px] leading-snug text-ink-soft transition hover:bg-white/[0.08] hover:text-white rise-in"
            style={{ animationDelay: `${120 + i * 60}ms` }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
