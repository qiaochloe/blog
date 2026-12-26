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
      <div className="flex gap-4 text-sm">
        {(["Hangman", "Word search"] as const).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === name}
            className={`cursor-pointer underline-offset-4 hover:underline ${tab === name ? "underline" : "text-neutral-600"}`}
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

const MISSES = 6;
const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

function Hangman({ progress, update, check }: Props) {
  const { letters } = progress;
  const missed = Object.keys(letters).filter((ch) => letters[ch].length === 0);
  const lost = missed.length >= MISSES;
  const word = Array.from(
    { length: HANGMAN_LENGTH },
    (_, i) => Object.keys(letters).find((ch) => letters[ch].includes(i)) ?? "",
  );

  const guess = async (letter: string) => {
    if (lost || letters[letter]) return;
    const { places } = await Game.ask({ letter }).catch(() => ({ places: null }));
    if (places) update((p) => ({ letters: { ...p.letters, [letter]: places } }));
  };

  const full = word.every(Boolean) ? word.join("") : "";
  useEffect(() => {
    if (full) check(full).catch(() => {});
    // The word fills once, so this runs once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);

  useEffect(() => {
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
          <span key={i} className="h-7 w-5 border-b border-neutral-900 text-center font-mono uppercase">
            {ch}
          </span>
        ))}
      </div>
      <div className="text-sm text-neutral-600" aria-live="polite">
        {lost ? (
          <button
            type="button"
            className="cursor-pointer underline decoration-neutral-300 underline-offset-2"
            onClick={() => update(() => ({ letters: {} }))}
          >
            Out of guesses. Try again
          </button>
        ) : (
          `Wrong guesses left: ${MISSES - missed.length}`
        )}
      </div>
      <div className="flex flex-col gap-1">
        {KEYS.map((row) => (
          <div key={row} className="flex gap-1">
            {row.split("").map((ch) => (
              <button
                key={ch}
                type="button"
                disabled={lost || Boolean(letters[ch])}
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

  static Mark({ from, to, className }: { from: Cell; to: Cell; className: string }) {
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

function WordSearch({ progress, update }: Props) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState<Cell | null>(null);
  const [to, setTo] = useState<Cell | null>(null);
  const { found } = progress;

  const cellAt = (e: PointerEvent): Cell => {
    const box = gridRef.current!.getBoundingClientRect();
    const clamp = (n: number, max: number) => Math.min(max - 1, Math.max(0, Math.floor(n)));
    return {
      r: clamp(((e.clientY - box.top) / box.height) * ROWS, ROWS),
      c: clamp(((e.clientX - box.left) / box.width) * COLS, COLS),
    };
  };

  const finish = (start: Cell, end: Cell) => {
    const hit = Line.find(start, end);
    if (hit) {
      update((p) =>
        p.found.some((f) => f.word === hit.word) ? {} : { found: [...p.found, hit] },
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
        Drag across a word, or tap its first and last letters.
      </div>
      <div className="overflow-x-auto">
        <div
          ref={gridRef}
          className="relative min-w-[34rem] cursor-pointer select-none"
          onPointerDown={onPointerDown}
          onPointerMove={(e) =>
            from && e.pointerType !== "touch" && setTo(Line.snap(from, cellAt(e)))}
          onPointerUp={onPointerUp}
        >
          <svg viewBox={`0 0 ${COLS} ${ROWS}`} className="absolute inset-0 h-full w-full" aria-hidden>
            {found.map((f) => (
              <Line.Mark key={f.word} from={f.from} to={f.to} className="stroke-tuscan-sun-100" />
            ))}
            {from && to && <Line.Mark from={from} to={to} className="stroke-neutral-200" />}
          </svg>
          <div className="relative grid" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
            {GRID.join("")
              .split("")
              .map((ch, i) => (
                <span key={i} className="flex aspect-square items-center justify-center text-xs">
                  {ch}
                </span>
              ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 text-sm sm:grid-cols-4">
        {WORD_BANK.map((word) => (
          <span
            key={word}
            className={found.some((f) => f.word === word) ? "text-neutral-400 line-through" : ""}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}
