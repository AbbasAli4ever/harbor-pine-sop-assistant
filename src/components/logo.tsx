export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#dbe8ff" />
          <stop offset="100%" stopColor="#7c95ff" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="10" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.14)" />
      <path d="M16 6.5 L21.5 15 H18.6 L22.5 20.5 H9.5 L13.4 15 H10.5 Z" fill="url(#lg)" />
      <path d="M7 24.2 C 10 22.4, 13 22.4, 16 24.2 S 22 26, 25 24.2" fill="none" stroke="url(#lg)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
