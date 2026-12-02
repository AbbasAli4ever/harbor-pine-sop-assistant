"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";

/**
 * Handwritten signature text. The outline of each letter is drawn stroke by stroke from
 * left to right, then the ink fills in, like someone signing.
 *
 *   <Signature text="Welcome to Harbor" fontSize={48} duration={1.5} />
 */
type Props = {
  text: string;
  fontSize?: number;
  /** Seconds to write the whole text. */
  duration?: number;
  /** Seconds to wait before writing. */
  delay?: number;
  color?: string;
  className?: string;
  onDone?: () => void;
};

export function Signature({ text, fontSize = 48, duration = 1.5, delay = 0, color = "#ffffff", className = "", onDone }: Props) {
  const textRef = useRef<SVGTextElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [len, setLen] = useState(4000);
  const id = `sig${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  useLayoutEffect(() => {
    const measure = () => {
      const el = textRef.current;
      if (!el) return;
      const b = el.getBBox();
      const pad = fontSize * 0.18;
      setBox({ x: b.x - pad, y: b.y - pad, w: b.width + pad * 2, h: b.height + pad * 2 });
      // Generous dash length so every glyph outline starts hidden.
      setLen(Math.ceil(b.width * 6 + 400));
    };
    measure();
    // Re-measure once the web font has loaded.
    document.fonts?.ready.then(measure);
  }, [text, fontSize]);

  useLayoutEffect(() => {
    if (!onDone) return;
    const t = setTimeout(onDone, (delay + duration + 0.35) * 1000);
    return () => clearTimeout(t);
  }, [delay, duration, onDone]);

  const vb = box ?? { x: 0, y: -fontSize, w: fontSize * text.length * 0.5, h: fontSize * 1.4 };

  return (
    <svg
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      width={vb.w}
      height={vb.h}
      className={`max-w-full overflow-visible ${className}`}
      role="img"
      aria-label={text}
      style={{ visibility: box ? "visible" : "hidden" }}
    >
      <defs>
        <clipPath id={`${id}-reveal`}>
          <rect
            x={vb.x}
            y={vb.y}
            height={vb.h}
            width={vb.w}
            style={{
              transformOrigin: `${vb.x}px 0px`,
              animation: box ? `sig-reveal ${duration}s cubic-bezier(.55,.1,.35,1) ${delay}s both` : undefined,
            }}
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-reveal)`}>
        <text
          ref={textRef}
          x="0"
          y="0"
          fontSize={fontSize}
          className="font-signature"
          fill={color}
          stroke={color}
          strokeWidth={fontSize / 48}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={
            box
              ? ({
                  strokeDasharray: len,
                  strokeDashoffset: len,
                  fillOpacity: 0,
                  animation: `sig-stroke ${duration}s ease-in-out ${delay}s forwards, sig-fill ${duration * 0.45}s ease-out ${delay + duration * 0.7}s forwards`,
                } as React.CSSProperties)
              : undefined
          }
        >
          {text}
        </text>
      </g>
    </svg>
  );
}
