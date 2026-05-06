"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Category,
  GameState,
  CATEGORIES,
  calcScore,
  canScore,
  gameOver,
  newGame,
  rollDice,
  scoreCategory,
  toggleHold,
} from "@/lib/yahtzee";
import { Die } from "@/components/Die";
import { Scoresheet } from "@/components/Scoresheet";
import { StartScreen } from "@/components/StartScreen";
import { GameOver } from "@/components/GameOver";

export default function Page() {
  const [state, setState] = useState<GameState | null>(null);
  const [selected, setSelected] = useState<Category | null>(null);
  const [rolling, setRolling] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const rollTimeout = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rollTimeout.current) window.clearTimeout(rollTimeout.current);
    };
  }, []);

  const start = useCallback((p1: string, p2: string) => {
    setState(newGame(p1, p2));
    setSelected(null);
  }, []);

  const restart = useCallback(() => {
    if (!state) return;
    setState(newGame(state.players[0].name, state.players[1].name));
    setSelected(null);
    setConfirmRestart(false);
  }, [state]);

  const onRoll = useCallback(() => {
    if (!state || state.rollsLeft <= 0 || rolling) return;
    setRolling(true);
    setSelected(null);
    // commit final dice values immediately so we can preview, but UI flickers via Die
    const next = rollDice(state);
    setState(next);
    if (rollTimeout.current) window.clearTimeout(rollTimeout.current);
    rollTimeout.current = window.setTimeout(() => setRolling(false), 620);
  }, [state, rolling]);

  const onToggleHold = useCallback(
    (i: number) => {
      if (!state || rolling) return;
      setState(toggleHold(state, i));
    },
    [state, rolling]
  );

  const onSelect = useCallback(
    (cat: Category) => {
      if (!state || !state.hasRolled) return;
      if (!canScore(state, cat)) return;
      setSelected((prev) => (prev === cat ? null : cat));
    },
    [state]
  );

  const onCommitScore = useCallback(() => {
    if (!state || !selected) return;
    setState(scoreCategory(state, selected));
    setSelected(null);
  }, [state, selected]);

  if (!state) {
    return <StartScreen onStart={start} />;
  }

  const finished = gameOver(state);
  const player = state.players[state.current];
  const previewValue =
    selected !== null && state.hasRolled ? calcScore(selected, state.dice) : null;
  const selectedLabel =
    selected !== null ? CATEGORIES.find((c) => c.key === selected)?.label : null;

  return (
    <main className="h-[100dvh] flex flex-col bg-felt-deep">
      <Scoresheet state={state} selected={selected} onSelect={onSelect} />

      <FeltActionBar
        state={state}
        rolling={rolling}
        playerName={player.name}
        selected={selected}
        selectedLabel={selectedLabel ?? null}
        previewValue={previewValue}
        onRoll={onRoll}
        onToggleHold={onToggleHold}
        onCommitScore={onCommitScore}
        onRequestRestart={() => setConfirmRestart(true)}
      />

      {confirmRestart && (
        <ConfirmRestart
          onCancel={() => setConfirmRestart(false)}
          onConfirm={restart}
        />
      )}
      {finished && <GameOver state={state} onRestart={restart} />}
    </main>
  );
}

function FeltActionBar({
  state,
  rolling,
  playerName,
  selected,
  selectedLabel,
  previewValue,
  onRoll,
  onToggleHold,
  onCommitScore,
  onRequestRestart,
}: {
  state: GameState;
  rolling: boolean;
  playerName: string;
  selected: Category | null;
  selectedLabel: string | null;
  previewValue: number | null;
  onRoll: () => void;
  onToggleHold: (i: number) => void;
  onCommitScore: () => void;
  onRequestRestart: () => void;
}) {
  const canRoll = state.rollsLeft > 0 && !rolling;
  const mustScore = state.rollsLeft === 0 && state.hasRolled;
  const rollNumber = 3 - state.rollsLeft;

  return (
    <section className="felt-bg relative shrink-0 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 px-3">
      {/* Top thread */}
      <span className="absolute top-0 left-0 right-0 h-px brass-rule opacity-80" />

      {/* Player + restart row */}
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-brass-bright animate-pulse" />
          <span className="font-display italic text-[12px] tracking-[0.18em] uppercase text-brass-bright/90">
            {playerName}'s turn
          </span>
        </div>
        <div className="flex items-center gap-3">
          <RollPips current={rollNumber} />
          <button
            onClick={onRequestRestart}
            aria-label="Restart game"
            className="text-cream/70 hover:text-brass-bright text-[18px] leading-none px-1 transition-colors"
          >
            ↻
          </button>
        </div>
      </div>

      {/* Dice */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 pt-4 min-h-[72px]">
        {state.dice.map((d, i) => (
          <Die
            key={i}
            value={d}
            held={state.held[i]}
            rolling={rolling && !state.held[i]}
            disabled={!state.hasRolled || mustScore}
            onClick={() => onToggleHold(i)}
          />
        ))}
      </div>

      {/* Action button */}
      <div className="flex flex-col gap-2">
        {selected && previewValue !== null ? (
          <button
            onClick={onCommitScore}
            className="w-full rounded-full py-3 font-display italic text-[14px] tracking-[0.2em] uppercase
              bg-gradient-to-b from-brass-bright to-brass text-felt-deep
              shadow-[0_8px_22px_-10px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.6),inset_0_-2px_0_rgba(0,0,0,0.18)]
              active:translate-y-[1px] transition"
          >
            <span className="opacity-80 not-italic">Score</span>{" "}
            <span className="not-italic">{selectedLabel}</span>{" "}
            <span className="font-mono tnum not-italic">· {previewValue}</span>
          </button>
        ) : (
          <button
            onClick={onRoll}
            disabled={!canRoll || mustScore}
            className={[
              "w-full rounded-full py-3 font-display italic text-[15px] tracking-[0.22em] uppercase",
              "transition-all",
              canRoll && !mustScore
                ? "bg-gradient-to-b from-cream to-cream-deep text-felt-deep shadow-[0_8px_22px_-10px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.7),inset_0_-2px_0_rgba(0,0,0,0.18)] active:translate-y-[1px]"
                : "bg-felt-light/30 text-cream/40 cursor-not-allowed",
            ].join(" ")}
          >
            {mustScore
              ? "Choose a category to score"
              : !state.hasRolled
                ? "Roll the dice"
                : `Roll again · ${state.rollsLeft} left`}
          </button>
        )}
        <p className="text-center font-display italic text-[10px] tracking-[0.18em] uppercase text-cream/40">
          {!state.hasRolled
            ? "Tap roll to begin the turn"
            : mustScore
              ? "No rolls remaining"
              : selected
                ? "Tap a different category to change · or commit above"
                : "Tap dice to hold · tap a category to preview"}
        </p>
      </div>
    </section>
  );
}

function RollPips({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={[
            "w-1.5 h-1.5 rounded-full transition-colors",
            i < current ? "bg-brass-bright" : "bg-cream/20",
          ].join(" ")}
        />
      ))}
      <span className="ml-1 font-display italic text-[10px] tracking-[0.2em] uppercase text-cream/50">
        roll {Math.min(3, current + (current < 3 ? 1 : 0))}
      </span>
    </div>
  );
}

function ConfirmRestart({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center px-6">
      <div
        className="absolute inset-0 bg-felt-deep/80 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative z-10 max-w-xs w-full rounded-xl paper-bg p-5 border border-paper-line/50 animate-rise">
        <h3 className="font-display text-ink text-[20px] leading-tight">
          Restart the game?
        </h3>
        <p className="font-display italic text-[12px] text-ink-faded mt-1 mb-4">
          Current scores will be discarded.
        </p>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-full border border-paper-line/60 font-display italic text-[12px] tracking-[0.18em] uppercase text-ink-2 active:bg-cream-2/60"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-full bg-felt text-cream font-display italic text-[12px] tracking-[0.18em] uppercase active:translate-y-[1px]"
          >
            Restart
          </button>
        </div>
      </div>
    </div>
  );
}
