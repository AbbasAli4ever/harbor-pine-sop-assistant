"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Signature } from "@/components/ui/signature";
import { Logo } from "@/components/logo";
import { LoginForm } from "./login-form";

/**
 * Splash, then login:
 * 1. "Welcome to Harbor" is written large in the middle of the screen.
 * 2. It slides up and shrinks into its place at the top of the login screen.
 * 3. The logo and the login card fade in.
 */
const SPLASH_SCALE = 1.55;

export function LoginScreen() {
  const sigRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState<number | null>(null);
  const [settled, setSettled] = useState(false);

  useLayoutEffect(() => {
    const el = sigRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setOffset(window.innerHeight / 2 - (r.top + r.height / 2));
  }, []);

  const onWritten = useCallback(() => setSettled(true), []);

  return (
    <main className="flex h-full flex-col items-center justify-center overflow-y-auto px-4 py-10">
      <div className="flex w-full max-w-[400px] flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={settled ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.6, delay: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <Logo className="h-14 w-14" />
        </motion.div>

        <motion.div
          ref={sigRef}
          className="mt-3 flex justify-center"
          initial={false}
          animate={
            offset === null ? { opacity: 0 } : settled ? { y: 0, scale: 1, opacity: 1 } : { y: offset, scale: SPLASH_SCALE, opacity: 1 }
          }
          transition={settled ? { duration: 0.9, ease: [0.65, 0, 0.25, 1] } : { duration: 0 }}
        >
          {offset !== null && <Signature text="Welcome to Harbor" fontSize={46} duration={1.6} delay={0.2} onDone={onWritten} />}
        </motion.div>

        <motion.div
          className="mt-6 w-full"
          initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
          animate={settled ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: 24, filter: "blur(6px)" }}
          transition={{ duration: 0.7, delay: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
          style={{ pointerEvents: settled ? "auto" : "none" }}
        >
          <LoginForm />
          <p className="mt-6 text-center text-[12.5px] font-medium text-[#2a3566]">Accounts are set up by your manager.</p>
        </motion.div>
      </div>
    </main>
  );
}
