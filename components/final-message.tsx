"use client";

import { useEffect, useState } from "react";

export default function FinalMessage() {
  const [showLine1, setShowLine1] = useState(false);
  const [showLine2, setShowLine2] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setShowLine1(true), 800);
    const t2 = setTimeout(() => setShowLine2(true), 3500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <main
      className="relative w-full min-h-screen flex items-center justify-center overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse at center, #1a0e0a 0%, #0a0a0a 100%)",
      }}
    >
      {/* Warm glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 60%, rgba(220,120,80,0.15) 0%, transparent 60%)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-6 px-6 w-full max-w-sm sm:max-w-md text-center">
        <p
          className="font-sans text-base sm:text-xl md:text-2xl text-[#d4bfb0] tracking-wide leading-relaxed text-balance transition-opacity duration-[2500ms]"
          style={{ opacity: showLine1 ? 1 : 0 }}
        >
          You probably didn&apos;t think much while sending that…
        </p>

        {showLine2 && (
          <p
            className="font-sans text-xl sm:text-2xl md:text-3xl text-[#f0c8a0] tracking-wide leading-relaxed text-balance transition-opacity duration-[2500ms]"
            style={{ opacity: showLine2 ? 1 : 0 }}
          >
            But I remembered it.
          </p>
        )}
      </div>
    </main>
  );
}
