/** Harbor & Pine mark: a split pine of six folded branches, in white. */
export function Logo({ className = "h-8 w-8", color = "#ffffff" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill={color}>
      {/* left half */}
      <path d="M14.6 5 V12 L9 12 Z" />
      <path d="M14.6 10.5 V18 L8 18 Z" />
      <path d="M14.6 16.5 V24.5 L7.5 24.5 Z" />
      <rect x="13.4" y="5" width="1.2" height="22" />
      {/* right half */}
      <path d="M17.4 5 V12 L23 12 Z" />
      <path d="M17.4 10.5 V18 L24 18 Z" />
      <path d="M17.4 16.5 V24.5 L24.5 24.5 Z" />
      <rect x="17.4" y="5" width="1.2" height="22" />
    </svg>
  );
}

/** Logo mark plus the HARBOR PINE wordmark. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 text-white ${className}`}>
      <Logo className="h-7 w-7" />
      <span className="font-display text-[19px] font-extrabold uppercase leading-none tracking-[-0.02em]">Harbor Pine</span>
    </span>
  );
}
