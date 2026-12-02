"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { SignatureTitle, signatureTime } from "@/components/signature-title";
import { LoginForm } from "./login-form";

/**
 * Splash, then login:
 * 1. "Welcome to Harbor" is written large in the middle of the screen.
 * 2. It slides up and shrinks into its place at the top of the login screen.
 * 3. The logo and the login card fade in.
 */
const SPLASH_SCALE = 1.6;
const TEXT = "Welcome to Harbor";
const FONT = 30;
const DURATION = 0.7;
const STAGGER = 0.09;

export function LoginScreen() {
  const sigRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState<number | null>(null);
  const [settled, setSettled] = useState(false);

  // Distance from the signature's final spot to the middle of the screen. Re-measured while
  // the font loads (the signature changes size), until it starts moving up.
  useLayoutEffect(() => {
    const el = sigRef.current;
    if (!el || settled) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      // getBoundingClientRect includes the current transform, so undo it.
      const style = getComputedStyle(el).transform;
      const m = style && style !== "none" ? new DOMMatrixReadOnly(style) : null;
      const top = r.top - (m ? m.f : 0);
      const h = r.height / (m ? m.a || 1 : 1);
      setOffset(window.innerHeight / 2 - (top + h / 2));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [settled]);

  useEffect(() => {
    if (offset === null) return;
    // Wait for the writing to finish (plus a moment for the font to load), then move up.
    const t = setTimeout(() => setSettled(true), (signatureTime(TEXT, DURATION, 0, STAGGER) + 0.35) * 1000);
    return () => clearTimeout(t);
  }, [offset]);

  return (
    <main className="flex h-full flex-col items-center justify-center overflow-y-auto px-4 py-10">
      <div className="flex w-full max-w-[680px] flex-col items-center">

        <motion.div
          ref={sigRef}
          className="flex w-full justify-center"
          initial={false}
          animate={
            offset === null ? { opacity: 0 } : settled ? { y: 0, scale: 1, opacity: 1 } : { y: offset, scale: SPLASH_SCALE, opacity: 1 }
          }
          transition={settled ? { duration: 0.9, ease: [0.65, 0, 0.25, 1] } : { duration: 0 }}
        >
          {offset !== null && <SignatureTitle text={TEXT} fontSize={FONT} duration={DURATION} stagger={STAGGER} />}
        </motion.div>

        <motion.div
          className="mt-6 w-full max-w-[400px]"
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
