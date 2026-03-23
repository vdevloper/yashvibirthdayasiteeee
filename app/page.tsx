"use client";

import { useEffect, useRef, useState } from "react";
import ParticleCanvas from "@/components/particle-canvas";
import ChatBubble from "@/components/chat-bubble";
import FinalMessage from "@/components/final-message";

// Timeline (seconds)
const TIMELINE = {
  silence1End: 3,
  theyWait: 5,
  musicStart: 5,
  bubbleIn: 8,
  bubbleOut: 14,
  neverReplied: 15,
  soThisTime: 18,
  forYou: 20,
  silenceReset: 22,
  mainStart: 23,
  visualPeak: 45,
  openBtn: 55,
};

type Phase =
  | "silence1"
  | "some-messages"
  | "they-wait"
  | "bubble"
  | "never-replied"
  | "so-this-time"
  | "for-you"
  | "silence-reset"
  | "main"
  | "visual-peak"
  | "open-btn"
  | "final";

export default function Page() {
  const [phase, setPhase] = useState<Phase>("silence1");
  const [elapsed, setElapsed] = useState(0);
  const [showFinal, setShowFinal] = useState(false);
  const [bgGlow, setBgGlow] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  // Visible text states
  const [showLine1, setShowLine1] = useState(false); // "Some messages…"
  const [showLine2, setShowLine2] = useState(false); // "They just… wait."
  const [showBubble, setShowBubble] = useState(false);
  const [showNever, setShowNever] = useState(false);
  const [showSoThis, setShowSoThis] = useState(false);
  const [showForYou, setShowForYou] = useState(false);
  const [mainLines, setMainLines] = useState<boolean[]>(Array(7).fill(false));
  const [showMoreThan, setShowMoreThan] = useState(false);
  const [showOpenBtn, setShowOpenBtn] = useState(false);

  useEffect(() => {
    const audio = new Audio("/ambientpiano.mp3");
    audio.loop = true;
    audio.volume = 0;
    audioRef.current = audio;

    const tick = (now: number) => {
      if (!startRef.current) startRef.current = now;
      const t = (now - startRef.current) / 1000;
      setElapsed(t);

      // Music fade-in
      if (t >= TIMELINE.musicStart && audio.paused) {
        audio.play().catch(() => {});
      }
      if (!audio.paused) {
        if (t < TIMELINE.visualPeak) {
          const target = t < TIMELINE.mainStart ? 0.12 : 0.25;
          audio.volume = Math.min(audio.volume + 0.001, target);
        } else {
          audio.volume = Math.min(audio.volume + 0.001, 0.45);
        }
      }

      // Phase transitions
      if (t >= 1 && !showLine1) setShowLine1(true);
      if (t >= TIMELINE.theyWait && !showLine2) setShowLine2(true);
      if (t >= TIMELINE.bubbleIn && !showBubble) setShowBubble(true);
      if (t >= TIMELINE.bubbleOut) setShowBubble(false);
      if (t >= TIMELINE.neverReplied && !showNever) setShowNever(true);
      if (t >= TIMELINE.soThisTime && !showSoThis) setShowSoThis(true);
      if (t >= TIMELINE.forYou && !showForYou) setShowForYou(true);
      if (t >= TIMELINE.silenceReset && t < TIMELINE.mainStart) {
        setShowNever(false);
        setShowSoThis(false);
        setShowForYou(false);
        setShowLine1(false);
        setShowLine2(false);
      }

      // Main lines
      const mainDelays = [0, 3, 6, 9, 12, 15, 18];
      mainDelays.forEach((d, i) => {
        if (t >= TIMELINE.mainStart + d) {
          setMainLines((prev) => {
            if (prev[i]) return prev;
            const next = [...prev];
            next[i] = true;
            return next;
          });
        }
      });

      if (t >= TIMELINE.visualPeak && !bgGlow) setBgGlow(true);
      if (t >= TIMELINE.visualPeak + 3 && !showMoreThan)
        setShowMoreThan(true);
      if (t >= TIMELINE.openBtn && !showOpenBtn) setShowOpenBtn(true);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      audio.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (showFinal) {
    return <FinalMessage />;
  }

  const inMain = elapsed >= TIMELINE.mainStart;
  const inSilenceReset =
    elapsed >= TIMELINE.silenceReset && elapsed < TIMELINE.mainStart;
  const showIntroText =
    (showLine1 || showLine2) &&
    elapsed < TIMELINE.bubbleIn &&
    !inSilenceReset;
  const showTurningPoint =
    (showNever || showSoThis || showForYou) && !inSilenceReset;

  return (
    <main className="relative w-full min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#0a0a0a]">
      {/* Background glow */}
      <div
        className="absolute inset-0 transition-opacity duration-[4000ms] pointer-events-none"
        style={{
          opacity: bgGlow ? 1 : 0,
          background:
            "radial-gradient(ellipse at center, rgba(220,120,90,0.18) 0%, rgba(200,80,120,0.10) 40%, transparent 70%)",
        }}
      />

      {/* Particles */}
      {elapsed >= TIMELINE.visualPeak && <ParticleCanvas />}

      {/* Intro text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 pointer-events-none">
        {showIntroText && (
          <div className="flex flex-col items-center gap-4">
            <p
              className="font-sans text-xl sm:text-2xl md:text-3xl text-[#e8d5c4] tracking-wide text-center text-balance transition-opacity duration-[2000ms]"
              style={{ opacity: showLine1 ? 1 : 0 }}
            >
              Some messages… don&apos;t fade.
            </p>
            {showLine2 && (
              <p
                className="font-sans text-xl sm:text-2xl md:text-3xl text-[#e8d5c4] tracking-wide text-center text-balance transition-opacity duration-[2000ms]"
                style={{ opacity: showLine2 ? 1 : 0 }}
              >
                They just… wait.
              </p>
            )}
          </div>
        )}

        {/* Chat bubble */}
        {showBubble && (
          <div
            className="w-full max-w-[300px] sm:max-w-xs transition-opacity duration-[2000ms]"
            style={{ opacity: showBubble ? 1 : 0 }}
          >
            <ChatBubble />
          </div>
        )}

        {/* Turning point */}
        {showTurningPoint && (
          <div className="flex flex-col items-center gap-4 px-6">
            <p
              className="font-sans text-base sm:text-xl md:text-2xl text-[#c9b8a8] tracking-wide text-center text-balance transition-opacity duration-[2000ms]"
              style={{ opacity: showNever ? 1 : 0 }}
            >
              I never really replied to that…
            </p>
            {showSoThis && (
              <p
                className="font-sans text-base sm:text-xl md:text-2xl text-[#c9b8a8] tracking-wide text-center text-balance transition-opacity duration-[2000ms]"
                style={{ opacity: showSoThis ? 1 : 0 }}
              >
                So this time… I will.
              </p>
            )}
            {showForYou && (
              <p
                className="font-sans text-xl sm:text-2xl md:text-3xl font-light text-[#f0c8b0] tracking-widest text-center text-balance transition-opacity duration-[2000ms]"
                style={{ opacity: showForYou ? 1 : 0 }}
              >
                For you, Yashvi.
              </p>
            )}
          </div>
        )}

        {/* Silence reset — blank */}
        {inSilenceReset && <div />}

        {/* Main message */}
        {inMain && (
          <div className="flex flex-col items-center gap-4 px-5 w-full max-w-sm sm:max-w-md md:max-w-lg text-center">
            {[
              "Happiest birthday 🎉",
              "I hope you get everything you want…",
              "and even the things you never ask for.",
              "More smiles.",
              "More calm moments.",
              "More reasons to feel happy for no reason.",
              "Because… you deserve that kind of year.",
            ].map((line, i) => (
              <p
                key={i}
                className={`font-sans tracking-wide transition-opacity duration-[2500ms] text-balance text-[#ede0d4] ${
                  i === 0
                    ? "text-xl sm:text-2xl md:text-3xl"
                    : i <= 2
                    ? "text-sm sm:text-lg md:text-xl"
                    : i === 6
                    ? "text-base sm:text-xl md:text-2xl font-light italic"
                    : "text-sm sm:text-base md:text-lg text-[#d4bfb0]"
                }`}
                style={{ opacity: mainLines[i] ? 1 : 0 }}
              >
                {line}
              </p>
            ))}

            {showMoreThan && (
              <p
                className="font-sans text-xl sm:text-2xl md:text-3xl text-[#f2c4a0] tracking-wide transition-opacity duration-[3000ms] mt-1"
                style={{ opacity: showMoreThan ? 1 : 0 }}
              >
                More than you realize.
              </p>
            )}

            {showOpenBtn && (
              <button
                onClick={() => setShowFinal(true)}
                className="mt-5 px-8 py-3 rounded-full border border-[#c08870] text-[#f0d4c0] font-sans text-sm sm:text-base tracking-widest transition-all duration-700 hover:bg-[#c08870]/20 hover:scale-105 active:scale-95 touch-manipulation"
                style={{
                  animation: "fadeInUp 1.2s ease forwards",
                  opacity: 0,
                  minHeight: "48px",
                }}
              >
                Open this
              </button>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  );
}
