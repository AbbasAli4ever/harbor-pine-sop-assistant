"use client";

import { useActionState, useState } from "react";
import { signIn, signUp, type AuthState } from "./actions";

export function LoginForm({ confirmError }: { confirmError: boolean }) {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [inState, inAction, inPending] = useActionState<AuthState, FormData>(signIn, {});
  const [upState, upAction, upPending] = useActionState<AuthState, FormData>(signUp, {});
  const state = mode === "in" ? inState : upState;
  const pending = mode === "in" ? inPending : upPending;

  return (
    <div className="glass-strong rounded-[28px] p-6 sm:p-7">
      <div className="mb-6 grid grid-cols-2 rounded-full bg-white/[0.05] p-1 text-sm">
        {(["in", "up"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full py-2 font-medium transition ${
              mode === m ? "bg-white/[0.12] text-white shadow-sm" : "text-ink-soft hover:text-white"
            }`}
          >
            {m === "in" ? "Log in" : "Create account"}
          </button>
        ))}
      </div>

      <form action={mode === "in" ? inAction : upAction} className="space-y-4">
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={mode === "in" ? "current-password" : "new-password"}
          hint={mode === "up" ? "At least 8 characters" : undefined}
        />

        {confirmError && !state.error && !state.notice && (
          <Message tone="error">That confirmation link has expired. Log in or sign up again.</Message>
        )}
        {state.error && <Message tone="error">{state.error}</Message>}
        {state.notice && <Message tone="ok">{state.notice}</Message>}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 flex h-12 w-full items-center justify-center rounded-full bg-white text-[15px] font-medium text-[#0b1226] transition hover:bg-[#e6eeff] disabled:opacity-60"
        >
          {pending ? <Spinner /> : mode === "in" ? "Log in" : "Create account"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, hint, ...props }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-[13px] text-ink-soft">
        {label}
        {hint && <span className="text-ink-faint">{hint}</span>}
      </span>
      <input
        required
        {...props}
        className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-[15px] text-white outline-none transition placeholder:text-ink-faint focus:border-[#9cc4ff]/60 focus:bg-white/[0.07] focus:ring-4 focus:ring-[#9cc4ff]/10"
      />
    </label>
  );
}

function Message({ tone, children }: { tone: "error" | "ok"; children: React.ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-2xl px-4 py-3 text-sm ${
        tone === "error" ? "bg-rose-500/10 text-rose-200 ring-1 ring-rose-400/20" : "bg-emerald-500/10 text-emerald-200 ring-1 ring-emerald-400/20"
      }`}
    >
      {children}
    </p>
  );
}

function Spinner() {
  return <span className="h-5 w-5 rounded-full border-2 border-[#0b1226]/25 border-t-[#0b1226]" style={{ animation: "spin-slow 0.8s linear infinite" }} />;
}
