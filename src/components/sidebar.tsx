"use client";

import Link from "next/link";
import { useState } from "react";
import type { ChatSessionRow } from "@/lib/types";
import { signOut } from "@/app/login/actions";
import { Logo } from "./logo";

export type SopSummary = { slug: string; title: string; sections: number };

type Props = {
  email: string;
  sessions: ChatSessionRow[];
  activeId: string | null;
  sops: SopSummary[];
  open: boolean;
  onClose: () => void;
  onDelete: (id: string) => void;
};

function groupLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const t = d.getTime();
  if (t >= start) return "Today";
  if (t >= start - 86_400_000) return "Yesterday";
  if (t >= start - 7 * 86_400_000) return "Previous 7 days";
  return "Older";
}

export function Sidebar({ email, sessions, activeId, sops, open, onClose, onDelete }: Props) {
  const [showSops, setShowSops] = useState(false);

  const groups: { label: string; items: ChatSessionRow[] }[] = [];
  for (const s of sessions) {
    const label = groupLabel(s.updated_at);
    const g = groups.find((x) => x.label === label);
    if (g) g.items.push(s);
    else groups.push({ label, items: [s] });
  }

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[280px] flex-col border-r border-white/[0.06] bg-[#0a1022]/80 backdrop-blur-2xl transition-transform duration-300 md:static md:z-auto md:translate-x-0 md:bg-[#0a1022]/35 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2.5 px-5 pb-4 pt-5">
          <Logo className="h-8 w-8" />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold leading-tight text-white">Harbor &amp; Pine</p>
            <p className="text-[12px] leading-tight text-ink-faint">SOP assistant</p>
          </div>
        </div>

        <div className="px-3">
          <Link
            href="/"
            onClick={onClose}
            className="glass flex h-11 items-center gap-2.5 rounded-full px-4 text-[14px] font-medium text-white transition hover:bg-white/[0.09]"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M10 4.5v11M4.5 10h11" />
            </svg>
            New chat
          </Link>
        </div>

        <nav className="scroll-soft mt-5 flex-1 overflow-y-auto px-3 pb-4" aria-label="Chat history">
          {sessions.length === 0 && <p className="px-3 text-[13px] leading-relaxed text-ink-faint">Your chats show up here.</p>}
          {groups.map((g) => (
            <div key={g.label} className="mb-4">
              <p className="mb-1 px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-ink-faint">{g.label}</p>
              <ul className="space-y-0.5">
                {g.items.map((s) => {
                  const active = s.id === activeId;
                  return (
                    <li key={s.id} className="group relative">
                      <Link
                        href={`/c/${s.id}`}
                        onClick={onClose}
                        className={`flex items-center gap-2.5 rounded-full py-2 pl-3 pr-9 text-[13.5px] transition ${
                          active ? "bg-white/[0.09] text-white" : "text-ink-soft hover:bg-white/[0.05] hover:text-white"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${active ? "bg-[#9cc4ff]" : "bg-white/20"}`} />
                        <span className="truncate">{s.title}</span>
                      </Link>
                      <button
                        onClick={() => onDelete(s.id)}
                        aria-label={`Delete chat ${s.title}`}
                        className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-ink-faint opacity-0 transition hover:bg-white/10 hover:text-rose-200 focus:opacity-100 group-hover:opacity-100"
                      >
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                          <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" />
                        </svg>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/[0.06] p-3">
          <button
            onClick={() => setShowSops((v) => !v)}
            aria-expanded={showSops}
            className="flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left transition hover:bg-white/[0.05]"
          >
            <span>
              <span className="block text-[11px] uppercase tracking-[0.08em] text-ink-faint">Knowledge</span>
              <span className="block text-[13.5px] text-white">{sops.length} SOPs loaded</span>
            </span>
            <svg viewBox="0 0 16 16" className={`h-4 w-4 text-ink-faint transition ${showSops ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M4 10l4-4 4 4" />
            </svg>
          </button>
          {showSops && (
            <ul className="scroll-soft mb-2 max-h-[34vh] space-y-0.5 overflow-y-auto px-1">
              {sops.map((s) => (
                <li key={s.slug} className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-[12.5px] text-ink-soft">
                  <span className="truncate">{s.title}</span>
                  <span className="shrink-0 rounded-full bg-white/[0.06] px-2 py-0.5 text-[10.5px] text-ink-faint">{s.sections} sections</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-1 flex items-center gap-2.5 rounded-2xl px-3 py-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a9c1ff] to-[#7a5cff] text-[13px] font-semibold uppercase text-[#0b1226]">
              {email.slice(0, 1) || "?"}
            </span>
            <span className="min-w-0 flex-1 truncate text-[13px] text-ink-soft">{email}</span>
            <form action={signOut}>
              <button
                type="submit"
                aria-label="Log out"
                title="Log out"
                className="grid h-8 w-8 place-items-center rounded-full text-ink-faint transition hover:bg-white/10 hover:text-white"
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8M12.5 13.5 16 10l-3.5-3.5M16 10H8" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}
