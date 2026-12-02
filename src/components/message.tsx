"use client";

import { useState } from "react";
import type { ChatMessage, ChatSource } from "@/lib/types";
import { Logo } from "./logo";

export function MessageView({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end rise-in">
        <div
          className={`glass max-w-[85%] whitespace-pre-wrap rounded-[22px] rounded-br-md px-4 py-2.5 text-[15px] leading-relaxed text-white ${
            message.failed ? "opacity-60" : ""
          }`}
        >
          {message.content}
        </div>
      </div>
    );
  }

  const notCovered = message.status === "not_covered";
  return (
    <div className="flex gap-3 rise-in">
      <Logo className="mt-1 h-7 w-7 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="glass-strong rounded-[22px] rounded-tl-md px-4 py-3.5 sm:px-5">
          {message.status && message.status !== "answered" && <StatusTag status={message.status} />}
          <AnswerText text={message.content} muted={notCovered} />
        </div>
        {message.sources.length > 0 && <Sources sources={message.sources} />}
      </div>
    </div>
  );
}

export function ThinkingView() {
  return (
    <div className="flex gap-3 rise-in">
      <span className="relative mt-1 h-7 w-7 shrink-0">
        <span className="absolute inset-0 rounded-[10px] bg-[conic-gradient(from_0deg,#7c95ff,#dbe8ff,#8b7dff,#7c95ff)] opacity-80 blur-[6px]" style={{ animation: "spin-slow 2.4s linear infinite" }} />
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
function AnswerText({ text, muted }: { text: string; muted?: boolean }) {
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
      {blocks.map((b, i) =>
        b.type === "p" ? (
          <p key={i}>{inline(b.lines[0])}</p>
        ) : (
          <ul key={i} className="space-y-1.5">
            {b.lines.map((l, j) => (
              <li key={j} className="relative pl-4 before:absolute before:left-0 before:top-[0.7em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#9cc4ff]/70">
                {inline(l)}
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}

function inline(s: string) {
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

function splitSop(title: string) {
  const m = title.match(/^(SOP\s*\d+)\s*[:\-–]\s*(.*)$/i);
  return m ? { code: m[1], name: m[2] } : { code: "SOP", name: title };
}

function Sources({ sources }: { sources: ChatSource[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="mt-2.5">
      <p className="mb-1.5 pl-1 text-[11px] font-medium uppercase tracking-[0.08em] text-ink-faint">
        {sources.length === 1 ? "Source" : "Sources"}
      </p>
      <div className="space-y-1.5">
        {sources.map((s) => {
          const { code, name } = splitSop(s.sop);
          const isOpen = open === s.sectionId;
          return (
            <div key={s.sectionId} className="glass overflow-hidden rounded-2xl">
              <button
                onClick={() => setOpen(isOpen ? null : s.sectionId)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-white/[0.04]"
              >
                <span className="shrink-0 rounded-lg bg-[#9cc4ff]/12 px-2 py-1 font-mono text-[11px] font-medium text-[#bcd5ff] ring-1 ring-[#9cc4ff]/20">
                  {code}
                </span>
                <span className="grid min-w-0 flex-1 gap-0.5 sm:grid-cols-2 sm:gap-3">
                  <span className="min-w-0">
                    <span className="block text-[10.5px] uppercase tracking-wide text-ink-faint">SOP</span>
                    <span className="block truncate text-[13px] text-white">{name}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10.5px] uppercase tracking-wide text-ink-faint">Section</span>
                    <span className="block truncate text-[13px] text-ink-soft">{s.section}</span>
                  </span>
                </span>
                <svg
                  viewBox="0 0 16 16"
                  className={`h-4 w-4 shrink-0 text-ink-faint transition ${isOpen ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                >
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </button>
              {isOpen && (
                <blockquote className="mx-3 mb-3 border-l-2 border-[#9cc4ff]/40 pl-3 text-[13px] italic leading-relaxed text-ink-soft">
                  &ldquo;{s.quote}&rdquo;
                </blockquote>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
