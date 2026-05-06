"use client";

import { useEffect, useMemo, useState } from "react";
import { GameState, totalScore, winner } from "@/lib/yahtzee";

export function GameOver({
  state,
  onRestart,
}: {
  state: GameState;
  onRestart: () => void;
}) {
  const w = winner(state);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setShow(true), 50);
    return () => window.clearTimeout(id);
  }, []);

  const confetti = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 2 + Math.random() * 1.6,
        rotate: Math.random() * 360,
        color: ["#c8a358", "#ecd394", "#f3e9d0", "#3d9270"][i % 4],
        size: 6 + Math.random() * 6,
      })),
    []
  );

  const t0 = totalScore(state.players[0]);
  const t1 = totalScore(state.players[1]);
  const winnerName =
    w === "tie" ? null : state.players[w].name;
  const winnerScore = w === "tie" ? null : Math.max(t0, t1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
      <div
        className={[
          "absolute inset-0 transition-opacity duration-500",
          show ? "opacity-100" : "opacity-0",
        ].join(" ")}
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(11,42,29,0.92) 0%, rgba(11,42,29,0.98) 70%)",
          backdropFilter: "blur(6px)",
        }}
      />

      {/* confetti */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {confetti.map((c, i) => (
          <span
            key={i}
            className="absolute top-[-10vh] confetti-piece"
            style={{
              left: `${c.left}%`,
              width: c.size,
              height: c.size * 0.4,
              background: c.color,
              transform: `rotate(${c.rotate}deg)`,
              animationDelay: `${c.delay}s`,
              animationDuration: `${c.duration}s`,
              borderRadius: 1,
            }}
          />
        ))}
      </div>

      <div
        className={[
          "relative z-10 max-w-sm w-full text-center transition-all duration-700",
          show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
        ].join(" ")}
      >
        <p className="font-display italic text-[11px] uppercase tracking-[0.4em] text-brass-bright/80 mb-2">
          ✦ The Final Tally ✦
        </p>

        {w === "tie" ? (
          <>
            <h2
              className="font-display text-cream leading-[0.9]"
              style={{
                fontSize: "clamp(48px, 14vw, 80px)",
                fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'WONK' 1",
              }}
            >
              A draw.
            </h2>
            <p className="font-display italic text-[14px] text-cream/70 mt-1">
              Both players ended on {t0}.
            </p>
          </>
        ) : (
          <>
            <h2
              className="font-display italic text-cream leading-[0.85]"
              style={{
                fontSize: "clamp(48px, 14vw, 80px)",
                fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'WONK' 1",
              }}
            >
              {winnerName}
            </h2>
            <p className="font-display text-[14px] tracking-[0.3em] uppercase text-brass-bright/90 mt-2">
              wins
            </p>
            <p className="font-mono tnum text-cream text-[44px] mt-1 leading-none">
              {winnerScore}
            </p>
          </>
        )}

        <div className="h-px brass-rule opacity-80 my-5" />

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="text-left">
            <span className="font-display italic text-[10px] uppercase tracking-[0.3em] text-cream/50">
              {state.players[0].name}
            </span>
            <div className="font-mono tnum text-cream text-[28px] leading-tight">
              {t0}
            </div>
          </div>
          <div className="text-right">
            <span className="font-display italic text-[10px] uppercase tracking-[0.3em] text-cream/50">
              {state.players[1].name}
            </span>
            <div className="font-mono tnum text-cream text-[28px] leading-tight">
              {t1}
            </div>
          </div>
        </div>

        <button
          onClick={onRestart}
          className="w-full rounded-full py-3.5 font-display italic text-[15px] tracking-[0.2em] uppercase
            bg-gradient-to-b from-brass-bright to-brass text-felt-deep
            shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.6),inset_0_-2px_0_rgba(0,0,0,0.18)]
            active:translate-y-[1px] transition"
        >
          ✦ Play Again ✦
        </button>
      </div>
    </div>
  );
}
