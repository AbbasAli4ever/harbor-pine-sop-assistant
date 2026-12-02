"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ChatMessage, ChatSessionRow } from "@/lib/types";
import { Sidebar, type SopSummary } from "./sidebar";
import { MessageView, ThinkingView } from "./message";
import { Composer } from "./composer";
import { SignatureTitle } from "./signature-title";
import { Logo } from "./logo";

const SUGGESTIONS = ["Can a guest bring a dog to the Harbor Loft?", "The door code isn't working. What do I do?"];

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
  const [typingId, setTypingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const tempSeq = useRef(0);

  const scrollToEnd = useCallback((smooth = false) => {
    const el = scrollRef.current;
    if (el && stick.current) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  useEffect(() => {
    stick.current = true;
    scrollToEnd(messages.length > initialMessages.length);
  }, [messages.length, busy, initialMessages.length, scrollToEnd]);

  async function ask(question: string) {
    if (busy || typingId) return;
    setError(null);
    setBusy(true);
    const temp: ChatMessage = {
      id: `temp-${++tempSeq.current}`,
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
      setTypingId(data.assistantMessage.id);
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
            className="glass grid h-10 w-10 place-items-center rounded-full text-white"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 7h16M4 12h10M4 17h16" />
            </svg>
          </button>
          <Logo className="h-7 w-7" />
        </div>

        <div
          ref={scrollRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          }}
          className="scroll-soft flex-1 overflow-y-auto"
        >
          {empty ? (
            <div className="flex h-full flex-col items-center justify-center px-4 pb-52">
              <div className="w-full max-w-[760px]">
                <SignatureTitle text="Ask your question" fontSize={38} duration={0.7} delay={0.1} stagger={0.09} />
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-[760px] space-y-7 px-4 pb-48 pt-10 sm:px-6 md:pt-14">
              {messages.map((m) => (
                <MessageView
                  key={m.id}
                  message={m}
                  typing={m.id === typingId}
                  onTypingProgress={scrollToEnd}
                  onTypingDone={() => setTypingId(null)}
                />
              ))}
              {busy && <ThinkingView />}
            </div>
          )}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0">
          <div className="pointer-events-auto mx-auto w-full max-w-[760px] px-4 pb-5 sm:px-6 sm:pb-7">
            {error && (
              <p role="alert" className="mb-3 rounded-2xl bg-rose-500/15 px-4 py-2.5 text-sm text-rose-100 ring-1 ring-rose-300/20 backdrop-blur">
                {error}
              </p>
            )}
            {empty && !busy && (
              <div className="mb-3 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={s}
                    onClick={() => ask(s)}
                    className="rise-in rounded-full bg-white/90 px-4 py-2 text-[13.5px] font-medium text-[#0b1226] shadow-[0_8px_24px_-12px_rgba(10,16,40,0.55)] ring-1 ring-white/60 backdrop-blur-md transition hover:bg-white"
                    style={{ animationDelay: `${900 + i * 120}ms` }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <Composer disabled={busy || !!typingId} onSend={ask} onVoiceError={setError} autoFocus />
            <p className="mt-2.5 text-center text-[12px] font-medium text-[#2a3566]">
              Answers come only from the SOPs. Always check the source before replying to a guest.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
