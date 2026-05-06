"use client";

import {
  CATEGORIES,
  Category,
  GameState,
  calcScore,
  isYahtzeeRoll,
  lowerSubtotal,
  totalScore,
  upperBonus,
  upperSubtotal,
} from "@/lib/yahtzee";

function PlayerColHeader({
  name,
  active,
  total,
}: {
  name: string;
  active: boolean;
  total: number;
}) {
  return (
    <div
      className={[
        "flex flex-col items-center py-2 px-1 rounded-md",
        active
          ? "bg-felt-deep/10 border border-brass/60 animate-active"
          : "border border-transparent",
      ].join(" ")}
    >
      <span
        className={[
          "text-[10px] uppercase tracking-[0.22em]",
          active ? "text-brass-deep" : "text-ink-faded",
        ].join(" ")}
      >
        {active ? "▸ on roll" : "waiting"}
      </span>
      <span
        className="font-display text-[15px] leading-tight text-ink truncate max-w-[10ch]"
        style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50" }}
        title={name}
      >
        {name}
      </span>
      <span className="font-mono tnum text-[18px] text-ink leading-tight tracking-tight">
        {total}
      </span>
    </div>
  );
}

function ScoreCell({
  filled,
  value,
  preview,
  selected,
  active,
  onClick,
  bonus,
}: {
  filled: boolean;
  value: number | undefined;
  preview: number | null;
  selected: boolean;
  active: boolean;
  onClick?: () => void;
  bonus?: number;
}) {
  const showPreview = !filled && active && preview !== null;
  const isZeroPreview = showPreview && preview === 0;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!active || filled}
      className={[
        "relative h-9 w-full rounded-[5px] border text-center",
        "font-mono tnum text-[15px]",
        "transition-colors duration-150",
        filled
          ? "border-paper-line/40 bg-cream-2/40 text-ink"
          : selected
            ? "border-brass bg-brass/20 text-ink ring-1 ring-brass/70"
            : active
              ? "border-paper-line/60 bg-cream/40 hover:bg-cream-2/70 active:bg-brass/15 text-ink"
              : "border-paper-line/30 bg-transparent text-ink-faded",
      ].join(" ")}
    >
      {filled ? (
        <span
          className={
            value === 0 ? "italic text-ink-faded line-through decoration-1 decoration-ink-rule/70" : ""
          }
        >
          {value}
          {bonus ? <sup className="ml-0.5 text-[10px] text-brass-deep">+{bonus}</sup> : null}
        </span>
      ) : showPreview ? (
        <span
          className={[
            "opacity-60 italic",
            isZeroPreview ? "text-ink-faded" : "text-ink-2",
          ].join(" ")}
        >
          {preview}
        </span>
      ) : (
        <span className="text-ink-faded/50">—</span>
      )}
    </button>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <div className="col-span-3 mt-2 mb-0.5 flex items-center gap-2 px-1">
      <span className="font-display italic text-[11px] tracking-[0.25em] uppercase text-ink-faded">
        {label}
      </span>
      <span className="flex-1 h-px brass-rule opacity-50" />
    </div>
  );
}

function TotalRow({
  label,
  values,
  emphasis = "normal",
}: {
  label: string;
  values: [number | string, number | string];
  emphasis?: "normal" | "bold" | "huge";
}) {
  const labelClass =
    emphasis === "huge"
      ? "font-display text-[14px] uppercase tracking-[0.18em] text-ink"
      : emphasis === "bold"
        ? "font-display text-[12px] uppercase tracking-[0.18em] text-ink-2"
        : "font-display italic text-[12px] text-ink-faded";

  const valClass =
    emphasis === "huge"
      ? "font-mono tnum text-[20px] text-ink"
      : emphasis === "bold"
        ? "font-mono tnum text-[15px] text-ink-2"
        : "font-mono tnum text-[13px] text-ink-faded";

  return (
    <div className="grid grid-cols-[1.4fr_0.85fr_0.85fr] items-center gap-1 px-1 py-1">
      <span className={labelClass}>{label}</span>
      <span className={`text-center ${valClass}`}>{values[0]}</span>
      <span className={`text-center ${valClass}`}>{values[1]}</span>
    </div>
  );
}

export function Scoresheet({
  state,
  selected,
  onSelect,
}: {
  state: GameState;
  selected: Category | null;
  onSelect: (cat: Category) => void;
}) {
  const [p0, p1] = state.players;
  const upperBonus0 = upperBonus(p0);
  const upperBonus1 = upperBonus(p1);
  const upperSub0 = upperSubtotal(p0);
  const upperSub1 = upperSubtotal(p1);
  const lowerSub0 = lowerSubtotal(p0);
  const lowerSub1 = lowerSubtotal(p1);
  const total0 = totalScore(p0);
  const total1 = totalScore(p1);

  const yahtzeeRolled = state.hasRolled && isYahtzeeRoll(state.dice);

  const upper = CATEGORIES.filter((c) => c.section === "upper");
  const lower = CATEGORIES.filter((c) => c.section === "lower");

  const renderRows = (cats: typeof CATEGORIES) =>
    cats.map((c) => {
      const v0 = p0.scores[c.key];
      const v1 = p1.scores[c.key];
      const preview = state.hasRolled ? calcScore(c.key, state.dice) : null;
      const isSelected = selected === c.key;

      return (
        <div
          key={c.key}
          className="grid grid-cols-[1.4fr_0.85fr_0.85fr] items-center gap-1 px-1"
        >
          <div className="flex flex-col py-0.5">
            <span className="font-display text-[13px] leading-tight text-ink">
              {c.label}
            </span>
            <span className="font-display italic text-[10px] text-ink-faded leading-tight">
              {c.hint}
            </span>
          </div>
          <ScoreCell
            filled={v0 !== undefined}
            value={v0}
            preview={preview}
            selected={isSelected && state.current === 0}
            active={state.current === 0}
            onClick={() => onSelect(c.key)}
          />
          <ScoreCell
            filled={v1 !== undefined}
            value={v1}
            preview={preview}
            selected={isSelected && state.current === 1}
            active={state.current === 1}
            onClick={() => onSelect(c.key)}
          />
        </div>
      );
    });

  return (
    <section className="paper-bg flex-1 min-h-0 overflow-y-auto scroll-soft border-y border-paper-line/40">
      <div className="mx-auto max-w-md px-3 pt-3 pb-6">
        {/* Card header */}
        <header className="flex items-end justify-between gap-1 px-1 mb-2">
          <div>
            <h1
              className="font-display text-ink text-[22px] leading-none tracking-tight"
              style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'WONK' 1" }}
            >
              Yahtzee
            </h1>
            <p className="font-display italic text-[11px] text-ink-faded leading-tight mt-0.5">
              Parlor edition · pass &amp; play
            </p>
          </div>
          <div className="text-right">
            <span className="font-display italic text-[10px] text-ink-faded uppercase tracking-[0.2em]">
              Round
            </span>
            <div className="font-mono tnum text-[14px] text-ink-2 leading-tight">
              {Math.min(13, Math.ceil(state.turn / 2))}/13
            </div>
          </div>
        </header>

        {/* Player column headers */}
        <div className="grid grid-cols-[1.4fr_0.85fr_0.85fr] items-end gap-1 px-1 mb-1">
          <span className="font-display italic text-[11px] text-ink-faded uppercase tracking-[0.18em]">
            Category
          </span>
          <PlayerColHeader name={p0.name} active={state.current === 0} total={total0} />
          <PlayerColHeader name={p1.name} active={state.current === 1} total={total1} />
        </div>

        <div className="h-px brass-rule mx-1 opacity-70 mb-1" />

        <SectionLabel label="Upper Section" />
        <div className="space-y-0.5">{renderRows(upper)}</div>

        <div className="h-px bg-paper-line/30 mx-1 my-1" />
        <TotalRow label="Upper subtotal" values={[upperSub0, upperSub1]} />
        <TotalRow
          label={`Bonus (${upperSub0 < 63 ? upperSub0 : "✓"} / ${upperSub1 < 63 ? upperSub1 : "✓"} / 63)`}
          values={[
            upperBonus0 ? "+35" : upperSub0 >= 63 ? "+35" : "—",
            upperBonus1 ? "+35" : upperSub1 >= 63 ? "+35" : "—",
          ]}
          emphasis="normal"
        />

        <SectionLabel label="Lower Section" />
        <div className="space-y-0.5">{renderRows(lower)}</div>

        {(p0.yahtzeeBonus > 0 || p1.yahtzeeBonus > 0) && (
          <TotalRow
            label="Yahtzee bonus"
            values={[
              p0.yahtzeeBonus > 0 ? `+${p0.yahtzeeBonus * 100}` : "—",
              p1.yahtzeeBonus > 0 ? `+${p1.yahtzeeBonus * 100}` : "—",
            ]}
          />
        )}

        <div className="h-px bg-paper-line/30 mx-1 my-1" />
        <TotalRow label="Lower subtotal" values={[lowerSub0 + p0.yahtzeeBonus * 100, lowerSub1 + p1.yahtzeeBonus * 100]} />

        <div className="h-px brass-rule mx-1 my-2 opacity-80" />
        <TotalRow
          label="Grand total"
          values={[total0, total1]}
          emphasis="huge"
        />

        {yahtzeeRolled && state.hasRolled && (
          <div className="mt-3 mx-1 rounded border border-brass/60 bg-brass/10 px-2 py-1.5 text-center">
            <span className="font-display italic text-[12px] text-ink-2 tracking-wide">
              ★ YAHTZEE on the table — choose where to score it.
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
