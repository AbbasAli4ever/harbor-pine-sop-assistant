"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage, ChatSource } from "@/lib/types";
import { Logo } from "./logo";

type Props = {
  message: ChatMessage;
  /** True for a brand-new answer: it is written out token by token. */
  typing?: boolean;
  onTypingProgress?: () => void;
  onTypingDone?: () => void;
};

export function MessageView({ message, typing, onTypingProgress, onTypingDone }: Props) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end rise-in">
        <div
          className={`glass-white max-w-[85%] whitespace-pre-wrap rounded-[22px] rounded-br-md px-4 py-2.5 text-[15px] leading-relaxed text-white ${
            message.failed ? "opacity-60" : ""
          }`}
        >
          {message.content}
        </div>
      </div>
    );
  }

  return <AssistantMessage message={message} typing={typing} onTypingProgress={onTypingProgress} onTypingDone={onTypingDone} />;
}

function AssistantMessage({ message, typing, onTypingProgress, onTypingDone }: Props) {
  const text = useTypewriter(message.content, !!typing, onTypingProgress, onTypingDone);
  const done = text.length >= message.content.length;
  const notCovered = message.status === "not_covered";

  return (
    <div className="flex gap-3 rise-in">
      <Logo className="mt-2 h-7 w-7 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="glass-strong rounded-[22px] rounded-tl-md px-4 py-3.5 sm:px-5">
          {message.status && message.status !== "answered" && <StatusTag status={message.status} />}
          <AnswerText text={text} muted={notCovered} caret={!done} />
        </div>
        {done && message.sources.length > 0 && <Sources sources={message.sources} />}
      </div>
    </div>
  );
}

/**
 * Writes the answer out a few characters at a time, word by word, like a streamed reply.
 * The answer is already checked against the SOPs on the server before it gets here.
 */
function useTypewriter(full: string, active: boolean, onProgress?: () => void, onDone?: () => void) {
  const [count, setCount] = useState(active ? 0 : full.length);
  const cb = useRef({ onProgress, onDone });
  useEffect(() => {
    cb.current = { onProgress, onDone };
  });

  useEffect(() => {
    if (!active) return;
    const tokens = full.match(/\S+\s*|\s+/g) ?? [full];
    let i = 0;
    let shown = 0;
    let raf = 0;
    let last = 0;
    const step = (t: number) => {
      // About 45 tokens a second, a little faster for long answers.
      const gap = tokens.length > 80 ? 14 : 22;
      if (t - last >= gap) {
        last = t;
        shown += tokens[i++]?.length ?? 0;
        setCount(shown);
        cb.current.onProgress?.();
      }
      if (i < tokens.length) raf = requestAnimationFrame(step);
      else cb.current.onDone?.();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [full, active]);

  return full.slice(0, count);
}

export function ThinkingView() {
  return (
    <div className="flex gap-3 rise-in">
      <span className="relative mt-1.5 h-7 w-7 shrink-0">
        <span
          className="absolute -inset-1 rounded-full bg-[conic-gradient(from_0deg,#7c95ff,#dbe8ff,#8b7dff,#7c95ff)] opacity-60 blur-[8px]"
          style={{ animation: "spin-slow 2.4s linear infinite" }}
        />
        <Logo className="relative h-7 w-7" />
      </span>
      <div className="glass-strong rounded-[22px] rounded-tl-md px-5 py-3.5">
        <span className="shimmer-text text-[15px] font-medium">Reading the SOPs...</span>
      </div>
    </div>
  );
}

function StatusTag({ status }: { status: "partial" | "not_covered" }) {
  const label = status === "partial" ? "Partly covered by the SOPs" : "Not in the SOPs";
  return (
    <span
      className={`mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium ${
        status === "partial" ? "bg-sky-400/10 text-sky-200 ring-1 ring-sky-300/20" : "bg-amber-400/10 text-amber-200 ring-1 ring-amber-300/20"
      }`}
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="8" cy="8" r="6.2" />
        <path d="M8 4.8v3.6M8 10.8v.2" strokeLinecap="round" />
      </svg>
      {label}
    </span>
  );
}

/** Renders the short answer: paragraphs, "-" bullet lines and **bold**. */
function AnswerText({ text, muted, caret }: { text: string; muted?: boolean; caret?: boolean }) {
  const blocks: { type: "p" | "ul"; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const bullet = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) {
      const last = blocks.at(-1);
      if (last?.type === "ul") last.lines.push(bullet[1]);
      else blocks.push({ type: "ul", lines: [bullet[1]] });
    } else blocks.push({ type: "p", lines: [line] });
  }

  return (
    <div className={`space-y-2.5 text-[15px] leading-relaxed ${muted ? "text-ink-soft" : "text-[#eef2ff]"}`}>
      {blocks.length === 0 && <Caret show={caret} />}
      {blocks.map((b, i) => {
        const isLast = i === blocks.length - 1;
        return b.type === "p" ? (
          <p key={i}>
            {inline(b.lines[0])}
            {isLast && <Caret show={caret} />}
          </p>
        ) : (
          <ul key={i} className="space-y-1.5">
            {b.lines.map((l, j) => (
              <li key={j} className="relative pl-4 before:absolute before:left-0 before:top-[0.7em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-white/60">
                {inline(l)}
                {isLast && j === b.lines.length - 1 && <Caret show={caret} />}
              </li>
            ))}
          </ul>
        );
      })}
    </div>
  );
}

function Caret({ show }: { show?: boolean }) {
  if (!show) return null;
  return <span className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[3px] animate-pulse rounded-full bg-white/80" />;
}

function inline(s: string) {
  // While typing, a bold marker can be half written: hide the unmatched "**".
  if ((s.match(/\*\*/g)?.length ?? 0) % 2 === 1) {
    const at = s.lastIndexOf("**");
    s = s.slice(0, at) + s.slice(at + 2);
  }
  return s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}

function sopName(title: string) {
  const m = title.match(/^SOP\s*\d+\s*[:\-–]\s*(.*)$/i);
  return m ? m[1] : title;
}

/** Sources as long white pills: one per SOP with its sections. Hover a section to see the exact quote. */
function Sources({ sources }: { sources: ChatSource[] }) {
  const groups: { sop: string; items: ChatSource[] }[] = [];
  for (const s of sources) {
    const g = groups.find((x) => x.sop === s.sop);
    if (g) g.items.push(s);
    else groups.push({ sop: s.sop, items: [s] });
  }
  return (
    <div className="mt-3 flex flex-wrap gap-2 pl-1">
      {groups.map((g, i) => (
        <span
          key={g.sop}
          className="rise-in inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-[18px] bg-white px-3.5 py-1.5 text-[12.5px] shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)]"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <span className="inline-flex min-w-0 items-center gap-2">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-[#3a4cc9]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 2.5h5.5L12.5 5.5v8H4z" />
              <path d="M9.5 2.5v3h3" />
            </svg>
            <span className="truncate font-semibold text-[#0b1226]">{sopName(g.sop)}</span>
          </span>
          {g.items.map((s) => (
            <span
              key={s.sectionId}
              title={`"${s.quote}"`}
              className="shrink-0 cursor-help rounded-full bg-[#0b1226]/[0.07] px-2 py-0.5 text-[11.5px] font-medium text-[#3b4566]"
            >
              {s.section}
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}
