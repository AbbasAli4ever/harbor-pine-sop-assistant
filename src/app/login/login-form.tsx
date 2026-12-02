"use client";

import { useActionState } from "react";
import { signIn, type AuthState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});

  return (
    <div className="glass-soft rounded-[28px] p-6 sm:p-7">
      <h2 className="mb-5 text-[17px] font-medium text-white">Log in</h2>
      <form action={action} className="space-y-4">
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Password" name="password" type="password" autoComplete="current-password" />

        {state.error && (
          <p role="alert" className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200 ring-1 ring-rose-400/20">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 flex h-12 w-full items-center justify-center rounded-full bg-white text-[15px] font-medium text-[#0b1226] transition hover:bg-[#e6eeff] disabled:opacity-60"
        >
          {pending ? (
            <span
              className="h-5 w-5 rounded-full border-2 border-[#0b1226]/25 border-t-[#0b1226]"
              style={{ animation: "spin-slow 0.8s linear infinite" }}
            />
          ) : (
            "Log in"
          )}
        </button>
      </form>
    </div>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] text-ink-soft">{label}</span>
      <input
        required
        {...props}
        className="h-12 w-full rounded-2xl border border-white/[0.12] bg-white/[0.06] px-4 text-[15px] text-white outline-none transition placeholder:text-ink-faint focus:border-[#9cc4ff]/60 focus:bg-white/[0.07] focus:ring-4 focus:ring-[#9cc4ff]/10"
      />
    </label>
  );
}
