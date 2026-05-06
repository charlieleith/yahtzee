"use client";

import { useEffect, useState } from "react";

type Pos =
  | "tl"
  | "tc"
  | "tr"
  | "ml"
  | "mc"
  | "mr"
  | "bl"
  | "bc"
  | "br";

const PIP_LAYOUT: Record<number, Pos[]> = {
  1: ["mc"],
  2: ["tl", "br"],
  3: ["tl", "mc", "br"],
  4: ["tl", "tr", "bl", "br"],
  5: ["tl", "tr", "mc", "bl", "br"],
  6: ["tl", "tr", "ml", "mr", "bl", "br"],
};

const POS_CLASS: Record<Pos, string> = {
  tl: "row-start-1 col-start-1",
  tc: "row-start-1 col-start-2",
  tr: "row-start-1 col-start-3",
  ml: "row-start-2 col-start-1",
  mc: "row-start-2 col-start-2",
  mr: "row-start-2 col-start-3",
  bl: "row-start-3 col-start-1",
  bc: "row-start-3 col-start-2",
  br: "row-start-3 col-start-3",
};

export function Die({
  value,
  held,
  rolling,
  disabled,
  onClick,
  size = "md",
}: {
  value: number;
  held: boolean;
  rolling: boolean;
  disabled?: boolean;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
}) {
  // Flicker random faces during roll for a tactile feel
  const [face, setFace] = useState(value);

  useEffect(() => {
    if (!rolling) {
      setFace(value);
      return;
    }
    const id = window.setInterval(() => {
      setFace(1 + Math.floor(Math.random() * 6));
    }, 70);
    return () => window.clearInterval(id);
  }, [rolling, value]);

  const sizeClass =
    size === "sm" ? "w-11 h-11" : size === "lg" ? "w-16 h-16" : "w-14 h-14";
  const pipSize = size === "sm" ? "w-1.5 h-1.5" : size === "lg" ? "w-2.5 h-2.5" : "w-2 h-2";
  const padding = size === "sm" ? "p-1.5" : size === "lg" ? "p-2.5" : "p-2";

  const positions = PIP_LAYOUT[face] ?? [];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`Die showing ${face}${held ? ", held" : ""}`}
      aria-pressed={held}
      className={[
        "relative shrink-0 select-none",
        sizeClass,
        "rounded-[22%]",
        "transition-transform duration-150",
        rolling ? "animate-tumble" : held ? "" : "active:scale-95",
        disabled && !rolling ? "opacity-95" : "",
        held
          ? "ring-2 ring-brass shadow-[0_0_18px_-2px_var(--color-brass)] -translate-y-1"
          : "ring-1 ring-ivory-shadow/60",
      ].join(" ")}
      style={{
        background:
          "linear-gradient(150deg, var(--color-ivory) 0%, var(--color-ivory) 55%, var(--color-ivory-2) 100%)",
        boxShadow: held
          ? "0 8px 18px -8px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.7), inset 0 -2px 4px rgba(0,0,0,0.10)"
          : "0 4px 10px -4px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.7), inset 0 -2px 4px rgba(0,0,0,0.10)",
      }}
    >
      <div
        className={[
          "grid grid-cols-3 grid-rows-3 w-full h-full",
          padding,
          "place-items-center",
        ].join(" ")}
      >
        {positions.map((p) => (
          <span
            key={p}
            className={[
              POS_CLASS[p],
              pipSize,
              "rounded-full bg-pip",
              "shadow-[inset_0_1px_0_rgba(255,255,255,0.18),inset_0_-1px_0_rgba(0,0,0,0.45)]",
            ].join(" ")}
          />
        ))}
      </div>
      {held && (
        <span
          className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] tracking-[0.25em] font-display italic text-brass-bright pointer-events-none"
          style={{ textShadow: "0 1px 0 rgba(0,0,0,0.6)" }}
        >
          HELD
        </span>
      )}
    </button>
  );
}
