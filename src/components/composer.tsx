"use client";

import { useRef, useState } from "react";

export function Composer({ disabled, onSend, autoFocus }: { disabled: boolean; onSend: (q: string) => void; autoFocus?: boolean }) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  function submit() {
    const q = value.trim();
    if (!q || disabled) return;
    onSend(q);
    setValue("");
    if (ref.current) ref.current.style.height = "auto";
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="glass-strong flex items-end gap-2 rounded-[28px] p-2 pl-5 transition focus-within:border-white/20 focus-within:shadow-[0_0_0_4px_rgba(156,196,255,0.08),0_24px_60px_-24px_rgba(0,0,0,0.7)]"
    >
      <textarea
        ref={ref}
        value={value}
        autoFocus={autoFocus}
        rows={1}
        maxLength={1000}
        placeholder="Ask about any SOP..."
        aria-label="Your question"
        onChange={(e) => {
          setValue(e.target.value);
          e.target.style.height = "auto";
          e.target.style.height = `${Math.min(e.target.scrollHeight, 180)}px`;
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        className="max-h-[180px] min-h-[44px] flex-1 resize-none bg-transparent py-[11px] text-[15px] leading-[22px] text-white outline-none placeholder:text-white/45"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        aria-label="Send"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#0b1226] transition hover:bg-[#e6eeff] disabled:bg-white/10 disabled:text-white/35"
      >
        <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 15.5V4.5M5 9.5l5-5 5 5" />
        </svg>
      </button>
    </form>
  );
}
