"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Signature } from "@/components/ui/signature";

// Componentry's own copy of the Lastoria font (served with cross-site access allowed).
const FONT_URL = "https://componentry.dev/LastoriaBoldRegular.otf";

/**
 * Wraps the Componentry <Signature> so it fits a layout. The component draws into an SVG
 * whose box doesn't match the letters (this script font has long swashes that spill out),
 * so we measure the real outline of the letters once the font has loaded and size the
 * wrapper to it.
 */
export function SignatureTitle({
  text,
  fontSize,
  duration,
  delay = 0,
  stagger = 0.2,
}: {
  text: string;
  fontSize: number;
  duration: number;
  delay?: number;
  stagger?: number;
}) {
  const inner = useRef<HTMLDivElement>(null);
  const outer = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [fit, setFit] = useState(1);

  // Shrink to fit narrow screens.
  useLayoutEffect(() => {
    const parent = outer.current?.parentElement;
    if (!parent || !box) return;
    const update = () => setFit(Math.min(1, (parent.clientWidth - 8) / box.w));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [box]);

  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const measure = () => {
      const svg = el.querySelector("svg");
      const paths = svg?.querySelectorAll(":scope > path");
      if (!svg || !paths || paths.length === 0) return false;
      let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      paths.forEach((p) => {
        const b = (p as SVGPathElement).getBBox();
        if (!b.width && !b.height) return;
        x1 = Math.min(x1, b.x);
        y1 = Math.min(y1, b.y);
        x2 = Math.max(x2, b.x + b.width);
        y2 = Math.max(y2, b.y + b.height);
      });
      if (!isFinite(x1)) return false;
      const pad = fontSize * 0.08;
      setBox({ x: x1 - pad, y: y1 - pad, w: x2 - x1 + pad * 2, h: y2 - y1 + pad * 2 });
      return true;
    };
    if (measure()) return;
    const mo = new MutationObserver(() => {
      if (measure()) mo.disconnect();
    });
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [text, fontSize]);

  return (
    <div
      ref={outer}
      className="relative mx-auto"
      style={box ? { width: box.w * fit, height: box.h * fit } : { width: 1, height: fontSize * 2.4, visibility: "hidden" }}
      role="img"
      aria-label={text}
    >
      <div ref={inner} className="absolute" style={
          box
            ? { left: 0, top: 0, transform: `scale(${fit}) translate(${-box.x}px, ${-box.y}px)`, transformOrigin: "0 0" }
            : { left: 0, top: 0 }
        } aria-hidden>
        <Signature text={text} fontSize={fontSize} duration={duration} delay={delay} stagger={stagger} color="#ffffff" fontUrl={FONT_URL} />
      </div>
    </div>
  );
}

/** Seconds until the signature has finished writing (each letter starts `stagger` seconds after the last). */
export function signatureTime(text: string, duration: number, delay = 0, stagger = 0.2) {
  return delay + Math.max(text.length - 1, 0) * stagger + duration;
}
