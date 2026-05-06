"use client";

import { useState } from "react";

export function StartScreen({
  onStart,
}: {
  onStart: (p1: string, p2: string) => void;
}) {
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");

  const begin = () => onStart(p1 || "Player 1", p2 || "Player 2");

  return (
    <div className="felt-bg min-h-[100dvh] flex flex-col items-center justify-center px-6 text-cream">
      <div className="absolute inset-0 pointer-events-none flex items-start justify-center pt-10 opacity-30">
        <DiceMark />
      </div>

      <div className="relative z-10 max-w-sm w-full animate-rise">
        <p className="font-display italic text-[11px] uppercase tracking-[0.4em] text-brass-bright/80 text-center mb-2">
          ✦ A Two-Player Parlor Game ✦
        </p>
        <h1
          className="font-display text-cream text-center leading-[0.85] mb-2"
          style={{
            fontSize: "clamp(56px, 18vw, 96px)",
            fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'WONK' 1",
            textShadow:
              "0 1px 0 rgba(255,255,255,0.10), 0 6px 20px rgba(0,0,0,0.55)",
          }}
        >
          <span className="italic">Y</span>ahtzee
        </h1>
        <div className="h-px brass-rule opacity-90 mb-1" />
        <p className="text-center font-display italic text-[12px] tracking-[0.18em] uppercase text-cream/70 mb-8">
          Five dice · Three rolls · Thirteen ways to score
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            begin();
          }}
          className="space-y-3"
        >
          <NameField label="Player One" value={p1} onChange={setP1} placeholder="e.g. Ada" />
          <NameField label="Player Two" value={p2} onChange={setP2} placeholder="e.g. Charles" />

          <button
            type="submit"
            className="mt-4 w-full rounded-full py-3.5 font-display italic text-[15px] tracking-[0.2em] uppercase
              bg-gradient-to-b from-brass-bright to-brass text-felt-deep
              shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.6),inset_0_-2px_0_rgba(0,0,0,0.18)]
              active:translate-y-[1px] active:shadow-[0_4px_14px_-6px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.5)]
              transition"
          >
            ✦ Begin the Game ✦
          </button>
        </form>

        <p className="text-center mt-6 font-display italic text-[11px] text-cream/40">
          Local pass &amp; play. No accounts. No internet required.
        </p>
      </div>
    </div>
  );
}

function NameField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="font-display italic text-[10px] uppercase tracking-[0.28em] text-brass-bright/70">
        {label}
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={14}
        className="mt-1 w-full bg-felt-deep/60 border border-felt-light/60 focus:border-brass focus:ring-1 focus:ring-brass
          rounded-md px-3 py-2.5 font-display text-[18px] text-cream placeholder:text-cream/30 outline-none
          transition-colors"
      />
    </label>
  );
}

function DiceMark() {
  return (
    <svg width="380" height="380" viewBox="0 0 200 200" aria-hidden>
      <defs>
        <radialGradient id="g" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#3d9270" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#0b2a1d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="95" fill="url(#g)" />
      <g transform="translate(60 65) rotate(-10)" opacity="0.85">
        <rect width="80" height="80" rx="16" fill="#f8f3e2" />
        <circle cx="40" cy="40" r="6" fill="#1a1410" />
      </g>
      <g transform="translate(48 70) rotate(15)" opacity="0.55">
        <rect width="70" height="70" rx="14" fill="#ebe2c9" />
        <circle cx="20" cy="20" r="5" fill="#1a1410" />
        <circle cx="50" cy="50" r="5" fill="#1a1410" />
      </g>
    </svg>
  );
}
