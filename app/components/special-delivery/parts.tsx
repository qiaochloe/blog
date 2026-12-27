"use client";

import { useState, type ReactNode } from "react";
import Button from "../Button";
import TextBox from "../TextBox";
import type { Drawing } from "./data";

// Resolves to whether the guess was right. It is null once the step is solved.
export type Check = ((guess: string) => Promise<boolean>) | null;

export function Molecule({
  drawing,
  label,
  scale = 1,
}: {
  drawing: Drawing;
  label: string;
  scale?: number;
}) {
  return (
    <svg
      viewBox={`0 0 ${drawing.width} ${drawing.height}`}
      width={drawing.width * scale}
      role="img"
      aria-label={label}
      className="h-auto max-w-full"
    >
      <path d={drawing.lines} fill="none" stroke="currentColor" />
      <path d={drawing.shapes} fill="currentColor" />
    </svg>
  );
}

// A reaction arrow with its label on the right.
export function Arrow({ label }: { label?: string }) {
  if (!label) return null;
  return (
    <div className="my-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <span />
      <svg viewBox="0 0 10 56" className="h-14 w-2.5" aria-hidden>
        <path d="M5 0V48" stroke="currentColor" />
        <path d="M1.5 46L5 56L8.5 46Z" fill="currentColor" />
      </svg>
      <span className="text-sm leading-snug text-neutral-600">{label}</span>
    </div>
  );
}

// The double line stands for the membrane.
export function Vesicle({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[2.5rem] border-[5px] border-double border-neutral-400 px-3 py-6 sm:px-6">
      {children}
    </div>
  );
}

// One puzzle, with hints that open one at a time.
export function Puzzle({
  number,
  hints,
  children,
}: {
  number: number;
  hints: ReactNode[];
  children: ReactNode;
}) {
  const [shown, setShown] = useState(0);
  return (
    <section className="my-8 flex flex-col gap-5">
      {/* The site styles h2 with a color and a margin that are too much here. */}
      <h2 style={{ color: "inherit", margin: 0 }}>Step {number}</h2>
      {children}
      {hints.slice(0, shown).map((hint, i) => (
        <div key={i} className="text-sm text-neutral-600">
          {hint}
        </div>
      ))}
      {shown < hints.length && (
        <button
          type="button"
          className="cursor-pointer self-start text-sm text-neutral-600 hover:text-neutral-900 hover:underline"
          onClick={() => setShown(shown + 1)}
        >
          {shown ? "Another hint" : "Hint"}
        </button>
      )}
    </section>
  );
}

// Checks one guess at a time and holds the message for a wrong one.
class Guess {
  static use(check: Check) {
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const send = async (guess: string) => {
      if (busy || !check) return;
      setBusy(true);
      try {
        setError((await check(guess)) ? null : "Not quite.");
      } catch {
        setError("Could not check that. Try again.");
      }
      setBusy(false);
    };
    return { error, setError, send };
  }
}

export function AnswerBox({ check }: { check: Check }) {
  const [text, setText] = useState("");
  const { error, setError, send } = Guess.use(check);
  if (!check) return null;
  return (
    <TextBox.Form
      action="Check"
      ready={text.trim() !== ""}
      error={error}
      onSubmit={() => text.trim() && send(text)}
    >
      <input
        className={TextBox.input}
        placeholder="Answer"
        aria-label="Answer"
        autoComplete="off"
        spellCheck={false}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setError(null);
        }}
      />
    </TextBox.Form>
  );
}

// For steps where the letters are typed into the clue.
export function LetterForm({
  guess,
  ready,
  check,
  children,
}: {
  guess: string;
  ready: boolean;
  check: Check;
  children: ReactNode;
}) {
  const { error, setError, send } = Guess.use(check);
  return (
    <form
      className="flex flex-col gap-4"
      onChange={() => setError(null)}
      onSubmit={(e) => {
        e.preventDefault();
        send(guess);
      }}
    >
      {children}
      {check && (
        <div className="flex items-center gap-3">
          <button className={Button.style} disabled={!ready}>
            Check
          </button>
          {error && <span className="text-sm text-red-600">{error}</span>}
        </div>
      )}
    </form>
  );
}

// A box for a few letters. Focus moves along the boxes in the same data-row.
export class LetterCell {
  private static move(el: HTMLInputElement, by: number) {
    const row = el.closest("[data-row]")?.querySelectorAll("input");
    if (row) row[Array.from(row).indexOf(el) + by]?.focus();
  }

  static Input({
    value = "",
    size = 1,
    skip = "",
    label,
    onChange,
  }: {
    value?: string;
    size?: number;
    skip?: string;
    label: string;
    onChange: (text: string) => void;
  }) {
    return (
      <input
        value={value}
        aria-label={label}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        className="block h-8 w-full rounded-sm border-0 bg-neutral-100 p-0 text-center font-mono text-base uppercase outline-none focus:bg-neutral-200"
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const letters = e.target.value.replace(/[^a-z]/gi, "").toUpperCase();
          const text = letters.replace(skip, "").slice(0, size);
          onChange(text);
          if (text.length === size) LetterCell.move(e.target, 1);
        }}
        onKeyDown={(e) => {
          if (e.key === "Backspace" && !value) LetterCell.move(e.currentTarget, -1);
        }}
      />
    );
  }

  static set(cells: string[], index: number, text: string) {
    const next = cells.slice();
    next[index] = text;
    return next;
  }

  static filled(cells: string[], count: number) {
    return Array.from({ length: count }, (_, i) => cells[i]).every(Boolean);
  }
}
