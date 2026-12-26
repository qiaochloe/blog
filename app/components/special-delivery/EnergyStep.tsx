"use client";

import { useState } from "react";
import Image from "next/image";
import { AnswerBox, type Check } from "./parts";
import type { Token } from "./progress";

export function EnergyStep({ check }: { check: Check }) {
  return (
    <>
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
        <Image
          src="/special-delivery/strand.png"
          width={436}
          height={458}
          alt="Two paired RNA strands with the bases G, C and U. One sugar has a question mark in place of its base."
          className="h-auto w-52"
        />
        <span>+</span>
        <svg viewBox="0 0 90 80" className="h-20" role="img" aria-label="A shape with three sides">
          <path d="M45 3L87 76H3Z" fill="none" stroke="currentColor" />
        </svg>
        <span>+</span>
        <div className="text-sm leading-relaxed whitespace-nowrap">
          P = 30.974 g/mol
          <br />
          O = 16 g/mol
          <br />
          Total = 94.974 g/mol
          <br />
          What is the molecule?
        </div>
      </div>
      <AnswerBox check={check} />
    </>
  );
}

type Placed = Record<string, Token>;

// Two centers with four arms each.
export class Store {
  static readonly supply: [Token, number][] = [
    ["ATP", 2],
    ["NE", 4],
    ["E", 4],
  ];
  static readonly arms = ["n", "e", "s", "w"];

  static left(placed: Placed, token: Token) {
    const total = Store.supply.find(([t]) => t === token)![1];
    return total - Object.values(placed).filter((t) => t === token).length;
  }

  // Each ATP has four of one kind, and the supply makes the kinds differ.
  static done(placed: Placed) {
    return ["1", "2"].every(
      (side) =>
        placed[`${side}c`] === "ATP" &&
        placed[`${side}n`] !== "ATP" &&
        Store.arms.every((arm) => placed[side + arm] && placed[side + arm] === placed[`${side}n`]),
    );
  }

  static Board({ placed, onChange }: { placed: Placed; onChange: (placed: Placed) => void }) {
    const [held, setHeld] = useState<Token | null>(null);
    const done = Store.done(placed);

    const put = (slot: string, token: Token | null) => {
      const next = { ...placed };
      delete next[slot];
      if (token && Store.left(next, token) > 0) next[slot] = token;
      onChange(next);
      if (token && Store.left(next, token) === 0) setHeld(null);
    };

    const spot = (slot: string, place: string) => (
      <button
        type="button"
        aria-label={`${placed[slot] ?? "Empty"}, ${place}`}
        disabled={done}
        className={`z-10 flex h-9 w-12 items-center justify-center rounded-md text-sm ${place} ${
          placed[slot] ? "bg-white" : "border border-dashed border-neutral-400 bg-white"
        }`}
        onClick={() => put(slot, placed[slot] ? null : held)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          put(slot, e.dataTransfer.getData("text/plain") as Token);
        }}
      >
        {placed[slot]}
      </button>
    );

    const bond = (side: string, arm: string, place: string) =>
      placed[`${side}c`] && placed[side + arm] ? (
        <span className={`bg-neutral-900 ${place}`} aria-hidden />
      ) : null;

    const cross = (side: string) => (
      <div
        key={side}
        className="grid place-items-center"
        style={{
          gridTemplateColumns: "3rem 1.25rem 3rem 1.25rem 3rem",
          gridTemplateRows: "2.25rem 1.25rem 2.25rem 1.25rem 2.25rem",
        }}
      >
        {spot(`${side}n`, "col-start-3 row-start-1")}
        {bond(side, "n", "col-start-3 row-start-2 h-full w-px")}
        {spot(`${side}w`, "col-start-1 row-start-3")}
        {bond(side, "w", "col-start-2 row-start-3 h-px w-full")}
        {spot(`${side}c`, "col-start-3 row-start-3")}
        {bond(side, "e", "col-start-4 row-start-3 h-px w-full")}
        {spot(`${side}e`, "col-start-5 row-start-3")}
        {bond(side, "s", "col-start-3 row-start-4 h-full w-px")}
        {spot(`${side}s`, "col-start-3 row-start-5")}
      </div>
    );

    return (
      <div className="my-6 flex flex-col gap-6">
        {!done && (
          <>
            <div>
              Place an ATP at the center of each space. Surround one with NE at the north, east,
              south and west. Surround the other with E.
            </div>
            <div className="flex gap-2">
              {Store.supply.map(([token]) => (
                <button
                  key={token}
                  type="button"
                  draggable={Store.left(placed, token) > 0}
                  disabled={Store.left(placed, token) === 0}
                  aria-pressed={held === token}
                  className={`cursor-grab rounded-md px-3 py-1 text-sm disabled:cursor-default disabled:opacity-40 ${
                    held === token ? "bg-neutral-300" : "bg-neutral-100 hover:bg-neutral-200"
                  }`}
                  onClick={() => setHeld(held === token ? null : token)}
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", token)}
                >
                  {token} <span className="text-neutral-500">{Store.left(placed, token)}</span>
                </button>
              ))}
            </div>
          </>
        )}
        <div className="flex flex-wrap justify-center gap-10">{["1", "2"].map(cross)}</div>
        {done && (
          <div className="text-center text-sm text-neutral-600">
            Real vesicles also hold about four of these molecules for each ATP.
          </div>
        )}
      </div>
    );
  }
}
