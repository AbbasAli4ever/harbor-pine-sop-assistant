/**
 * Full-screen background: soft blurred shapes that drift, and three layers of
 * waves along the bottom of the screen that roll sideways at different speeds,
 * blurred into a glowing horizon.
 */
const WAVE = "M0 150 C 240 95, 480 95, 720 150 S 1200 205, 1440 150 S 1920 95, 2160 150 S 2640 205, 2880 150 V320 H0 Z";
const WAVE_B = "M0 170 C 320 120, 400 230, 720 170 C 1040 110, 1120 220, 1440 170 C 1760 120, 1840 230, 2160 170 C 2480 110, 2560 220, 2880 170 V320 H0 Z";

export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Base night-sky gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(130%_90%_at_50%_0%,#141d3d_0%,#0d1430_45%,#0a1024_100%)]" />

      {/* Drifting blurred shapes */}
      <div
        className="backdrop-blob left-[-12vw] top-[-14vh] h-[70vh] w-[70vh] bg-[#3a4cc9]"
        style={{ animation: "drift-a 26s ease-in-out infinite", opacity: 0.3 }}
      />
      <div
        className="backdrop-blob right-[-12vw] top-[2vh] h-[68vh] w-[68vh] bg-[#4a4fd0]"
        style={{ animation: "drift-b 32s ease-in-out infinite", opacity: 0.26 }}
      />
      <div
        className="backdrop-blob left-[25vw] top-[30vh] h-[60vh] w-[60vh] bg-[#3d5bd6]"
        style={{ animation: "drift-c 38s ease-in-out infinite", opacity: 0.2 }}
      />

      {/* Waves: full width, bottom of the screen */}
      <div className="absolute inset-x-0 bottom-0 h-[46vh] waves-swell">
        <div className="absolute inset-x-0 bottom-0 h-full" style={{ filter: "blur(28px)", opacity: 0.85 }}>
          <div className="wave-layer" style={{ animation: "wave-x 38s linear infinite" }}>
            <svg viewBox="0 0 2880 320" preserveAspectRatio="none">
              <defs>
                <linearGradient id="w1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5b7cff" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#1a2a6b" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              <path d={WAVE} fill="url(#w1)" />
            </svg>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-[80%]" style={{ filter: "blur(22px)", opacity: 0.9 }}>
          <div className="wave-layer" style={{ animation: "wave-x-rev 27s linear infinite" }}>
            <svg viewBox="0 0 2880 320" preserveAspectRatio="none">
              <defs>
                <linearGradient id="w2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a9c8ff" stopOpacity="0.7" />
                  <stop offset="60%" stopColor="#6d8dff" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#2c3c8f" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              <path d={WAVE_B} fill="url(#w2)" />
            </svg>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-[55%]" style={{ filter: "blur(16px)" }}>
          <div className="wave-layer" style={{ animation: "wave-x 19s linear infinite" }}>
            <svg viewBox="0 0 2880 320" preserveAspectRatio="none">
              <defs>
                <linearGradient id="w3" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#dbe8ff" stopOpacity="0.55" />
                  <stop offset="45%" stopColor="#9fb8ff" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#4a63c9" stopOpacity="0.7" />
                </linearGradient>
              </defs>
              <path d={WAVE} fill="url(#w3)" />
            </svg>
          </div>
        </div>

        {/* Horizon glow */}
        <div
          className="absolute inset-x-[-10%] bottom-[-6vh] h-[22vh] rounded-[100%] bg-[#cfe0ff]"
          style={{ filter: "blur(60px)", opacity: 0.22, animation: "glow-breathe 7s ease-in-out infinite" }}
        />
      </div>

      {/* Fine grain so the gradients don't band */}
      <div
        className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />
    </div>
  );
}
