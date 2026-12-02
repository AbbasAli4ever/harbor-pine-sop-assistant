"use client";

import { useEffect, useRef } from "react";

const BARS = 5;
// Each bar listens to a different slice of the voice range, middle bars a bit louder.
const SHAPE = [0.55, 0.8, 1, 0.8, 0.55];

/** Tiny vertical lines that move with the microphone level. Flat and dim when not listening. */
export function VoiceBars({ analyser, active }: { analyser: AnalyserNode | null; active: boolean }) {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (!analyser) {
      bars.current.forEach((b) => b && (b.style.transform = "scaleY(0.18)"));
      return;
    }
    const data = new Uint8Array(analyser.frequencyBinCount);
    let raf = 0;
    const tick = () => {
      analyser.getByteFrequencyData(data);
      // Speech sits roughly in the first ~25% of bins at this FFT size.
      const span = Math.floor(data.length * 0.25);
      const per = Math.max(1, Math.floor(span / BARS));
      for (let i = 0; i < BARS; i++) {
        let sum = 0;
        for (let j = 0; j < per; j++) sum += data[2 + i * per + j] ?? 0;
        const level = Math.min(1, (sum / per / 255) * 1.8);
        const h = 0.18 + level * 0.82 * SHAPE[i];
        const b = bars.current[i];
        if (b) b.style.transform = `scaleY(${h.toFixed(3)})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [analyser]);

  return (
    <span aria-hidden className={`flex h-[22px] items-center gap-[3px] transition-opacity ${active ? "opacity-100" : "opacity-40"}`}>
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            bars.current[i] = el;
          }}
          className="h-full w-[3px] origin-center rounded-full bg-white transition-transform duration-75"
          style={{ transform: "scaleY(0.18)" }}
        />
      ))}
    </span>
  );
}
