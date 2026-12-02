"use client";

import { useRef, useState } from "react";
import { useDeepgram } from "@/hooks/use-deepgram";
import { VoiceBars } from "./voice-bars";

type Props = {
  disabled: boolean;
  onSend: (q: string) => void;
  onVoiceError?: (message: string) => void;
  autoFocus?: boolean;
};

export function Composer({ disabled, onSend, onVoiceError, autoFocus }: Props) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  // Text that was already in the box when the mic was turned on.
  const before = useRef("");

  const voice = useDeepgram({
    onText: (finalText, interim) => {
      const spoken = [finalText, interim].filter(Boolean).join(" ");
      const next = [before.current, spoken].filter(Boolean).join(before.current && spoken ? " " : "");
      setValue(next);
      resize();
    },
    onError: onVoiceError,
  });
  const listening = voice.state === "listening";
  const connecting = voice.state === "connecting";

  function resize() {
    const el = ref.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
    });
  }

  function submit() {
    const q = value.trim();
    if (!q || disabled) return;
    if (voice.state !== "idle") voice.stop();
    onSend(q);
    setValue("");
    if (ref.current) ref.current.style.height = "auto";
  }

  function toggleMic() {
    if (voice.state !== "idle") {
      voice.stop();
      ref.current?.focus();
      return;
    }
    before.current = value.trim();
    voice.start();
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className={`glass-strong flex items-end gap-2 rounded-[28px] p-2 pl-5 transition focus-within:border-white/20 ${
        listening ? "border-white/25 shadow-[0_0_0_4px_rgba(156,196,255,0.12),0_24px_60px_-24px_rgba(0,0,0,0.7)]" : ""
      }`}
    >
      <textarea
        ref={ref}
        value={value}
        autoFocus={autoFocus}
        rows={1}
        maxLength={1000}
        placeholder={listening ? "Listening..." : "Ask about any SOP..."}
        aria-label="Your question"
        onChange={(e) => {
          setValue(e.target.value);
          if (listening) before.current = e.target.value;
          resize();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        className="max-h-[180px] min-h-[44px] flex-1 resize-none bg-transparent py-[11px] text-[15px] leading-[22px] text-white outline-none placeholder:text-white/45"
      />

      {voice.state !== "idle" && (
        <span className="rise-in flex h-11 shrink-0 items-center pl-1">
          <VoiceBars analyser={voice.analyser} active={listening} />
        </span>
      )}

      <button
        type="button"
        onClick={toggleMic}
        disabled={disabled}
        aria-label={listening ? "Stop voice input" : "Speak your question"}
        aria-pressed={listening}
        className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full transition disabled:opacity-40 ${
          listening ? "bg-white/20 text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
        }`}
      >
        {listening && <span className="absolute inset-0 animate-ping rounded-full bg-white/15" />}
        {connecting ? (
          <span className="h-4 w-4 rounded-full border-2 border-white/25 border-t-white" style={{ animation: "spin-slow 0.8s linear infinite" }} />
        ) : listening ? (
          <span className="relative h-3.5 w-3.5 rounded-[4px] bg-white" />
        ) : (
          <svg viewBox="0 0 20 20" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <rect x="7" y="2.5" width="6" height="10" rx="3" />
            <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" />
          </svg>
        )}
      </button>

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
