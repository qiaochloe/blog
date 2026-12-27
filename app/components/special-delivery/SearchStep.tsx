"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { GRID, HANGMAN_LENGTH, WORD_BANK } from "./data";
import { Game, type Cell, type Found, type Progress } from "./progress";
import { AnswerBox, type Check } from "./parts";

type Props = {
  progress: Progress;
  update: (change: (p: Progress) => Partial<Progress>) => void;
  check: Check;
};

// Two ways to the same answer.
export function SearchStep(props: Props) {
  const [tab, setTab] = useState<"Hangman" | "Word search">("Hangman");
  return (
    <>
      <div>There are two ways to find this answer.</div>
      <div className="flex gap-2 text-sm">
        {(["Hangman", "Word search"] as const).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === name}
            className={`cursor-pointer rounded-md px-3 py-1 ${tab === name ? "bg-neutral-200" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"}`}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>
      {tab === "Hangman" ? <Hangman {...props} /> : <WordSearch {...props} />}
      <AnswerBox check={props.check} />
    </>
  );
}

function Again({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      className="cursor-pointer underline decoration-neutral-300 underline-offset-2"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

// One part for each wrong guess, after the gallows.
const GALLOWS = "M4 116H60M20 116V4H70V18";
const MAN = [
  "M60 28a10 10 0 1 0 20 0a10 10 0 1 0 -20 0",
  "M70 38V74",
  "M70 48L54 62",
  "M70 48L86 62",
  "M70 74L56 98",
  "M70 74L84 98",
];
const MISSES = MAN.length;
const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

function Hangman({ progress, update, check }: Props) {
  const { letters } = progress;
  const missed = Object.keys(letters).filter((ch) => letters[ch].length === 0);
  const lost = missed.length >= MISSES;
  const word = Array.from(
    { length: HANGMAN_LENGTH },
    (_, i) => Object.keys(letters).find((ch) => letters[ch].includes(i)) ?? "",
  );

  const full = word.every(Boolean) ? word.join("") : "";
  const closed = lost || Boolean(full);

  const guess = async (letter: string) => {
    if (closed || letters[letter]) return;
    const { places } = await Game.ask({ letter }).catch(() => ({
      places: null,
    }));
    if (places)
      update((p) => ({ letters: { ...p.letters, [letter]: places } }));
  };

  useEffect(() => {
    if (full) check?.(full).catch(() => {});
    // Only a newly filled word needs a check.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);

  // Typing anywhere plays the game until the step is solved. Then only clicks do.
  const solved = !check;
  useEffect(() => {
    if (solved) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      if (/^[a-z]$/i.test(e.key)) guess(e.key.toLowerCase());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-1 gap-y-2" aria-label="Hidden word">
        {word.map((ch, i) => (
          <span
            key={i}
            className="h-8 w-5 border-b border-neutral-900 text-center font-mono text-lg uppercase"
          >
            {ch}
          </span>
        ))}
      </div>
      <div className="text-sm text-neutral-600" aria-live="polite">
        {closed ? (
          <Again onClick={() => update(() => ({ letters: {} }))}>
            {lost ? "Out of guesses. Try again" : "Play again"}
          </Again>
        ) : (
          `Wrong guesses left: ${MISSES - missed.length}`
        )}
      </div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-10">
        <svg viewBox="0 0 90 120" className="h-32 w-24 shrink-0 sm:order-last" aria-hidden>
          <path
            d={GALLOWS + MAN.slice(0, missed.length).join("")}
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
          />
        </svg>
        <div className="flex flex-col gap-1">
          {KEYS.map((row) => (
            <div key={row} className="flex gap-1">
              {row.split("").map((ch) => (
                <button
                  key={ch}
                  type="button"
                  disabled={closed || Boolean(letters[ch])}
                  className={`h-9 w-7 rounded-sm text-sm uppercase sm:w-8 ${
                    letters[ch]
                      ? letters[ch].length
                        ? "bg-sap-green-100"
                        : "text-neutral-400 line-through"
                      : "cursor-pointer bg-neutral-100 hover:bg-neutral-200"
                  }`}
                  onClick={() => guess(ch)}
                >
                  {ch}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const ROWS = GRID.length;
const COLS = GRID[0].length;

class Line {
  // Moves the end onto the nearest of the 8 directions from the start.
  static snap(from: Cell, to: Cell): Cell {
    const dr = to.r - from.r;
    const dc = to.c - from.c;
    const turn = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)) * (Math.PI / 4);
    const ur = Math.round(Math.sin(turn));
    const uc = Math.round(Math.cos(turn));
    let n = Math.max(Math.abs(dr), Math.abs(dc));
    while (n > 0 && !GRID[from.r + ur * n]?.[from.c + uc * n]) n--;
    return { r: from.r + ur * n, c: from.c + uc * n };
  }

  static read(from: Cell, to: Cell) {
    const n = Math.max(Math.abs(to.r - from.r), Math.abs(to.c - from.c));
    return Array.from({ length: n + 1 }, (_, i) => {
      const at = n ? i / n : 0;
      return GRID[from.r + (to.r - from.r) * at][from.c + (to.c - from.c) * at];
    });
  }

  // The bank word on this line, read either way.
  static find(from: Cell, to: Cell): Found | null {
    const letters = Line.read(from, to);
    const texts = [letters.join(""), letters.slice().reverse().join("")];
    const word = WORD_BANK.find((w) => texts.includes(w.toUpperCase()));
    return word ? { word, from, to } : null;
  }

  static Mark({
    from,
    to,
    className,
  }: {
    from: Cell;
    to: Cell;
    className: string;
  }) {
    return (
      <line
        x1={from.c + 0.5}
        y1={from.r + 0.5}
        // A zero length line draws nothing, so a single cell gets a sliver.
        x2={to.c + 0.501}
        y2={to.r + 0.5}
        strokeWidth={0.8}
        strokeLinecap="round"
        className={className}
      />
    );
  }
}

function WordSearch({ progress, update, check }: Props) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState<Cell | null>(null);
  const [to, setTo] = useState<Cell | null>(null);
  const { found } = progress;

  const cellAt = (e: PointerEvent): Cell => {
    const box = gridRef.current!.getBoundingClientRect();
    const clamp = (n: number, max: number) =>
      Math.min(max - 1, Math.max(0, Math.floor(n)));
    return {
      r: clamp(((e.clientY - box.top) / box.height) * ROWS, ROWS),
      c: clamp(((e.clientX - box.left) / box.width) * COLS, COLS),
    };
  };

  const finish = (start: Cell, end: Cell) => {
    const hit = Line.find(start, end);
    if (hit) {
      update((p) =>
        p.found.some((f) => f.word === hit.word)
          ? {}
          : { found: [...p.found, hit] },
      );
    }
    setFrom(null);
    setTo(null);
  };

  // A drag marks a word in one go. A tap sets one end, and a second tap the other.
  const press = (cell: Cell) => {
    if (from) return finish(from, Line.snap(from, cell));
    setFrom(cell);
    setTo(cell);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    press(cellAt(e));
  };

  // A touch counts when it lifts, so scrolling the grid marks nothing.
  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerType === "touch") return press(cellAt(e));
    if (!from) return;
    const end = Line.snap(from, cellAt(e));
    if (end.r !== from.r || end.c !== from.c) finish(from, end);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="text-sm text-neutral-600">
        {!check && found.length === WORD_BANK.length ? (
          <Again onClick={() => update(() => ({ found: [] }))}>Play again</Again>
        ) : (
          "Drag across a word, or tap its first and last letters."
        )}
      </div>
      <div className="overflow-x-auto">
        <div
          ref={gridRef}
          className="relative min-w-[34rem] cursor-pointer select-none"
          onPointerDown={onPointerDown}
          onPointerMove={(e) =>
            from &&
            e.pointerType !== "touch" &&
            setTo(Line.snap(from, cellAt(e)))
          }
          onPointerUp={onPointerUp}
        >
          <svg
            viewBox={`0 0 ${COLS} ${ROWS}`}
            className="absolute inset-0 h-full w-full"
            aria-hidden
          >
            {found.map((f) => (
              <Line.Mark
                key={f.word}
                from={f.from}
                to={f.to}
                className="stroke-tuscan-sun-100"
              />
            ))}
            {from && to && (
              <Line.Mark from={from} to={to} className="stroke-neutral-200" />
            )}
          </svg>
          <div
            className="relative grid"
            style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
          >
            {GRID.join("")
              .split("")
              .map((ch, i) => (
                <span
                  key={i}
                  className="flex aspect-square items-center justify-center text-sm leading-none"
                >
                  {ch}
                </span>
              ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
        {WORD_BANK.map((word) => (
          <span
            key={word}
            className={
              found.some((f) => f.word === word)
                ? "text-neutral-400 line-through"
                : ""
            }
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}
