import type { Reveal, StepId } from "./data";

export type Cell = { r: number; c: number };
export type Found = { word: string; from: Cell; to: Cell };
export type Token = "ATP" | "NE" | "E";

export type Progress = {
  solved: Partial<Record<StepId, Reveal>>;
  letters: Record<string, number[]>;
  found: Found[];
  peptide: string[];
  mrna: string[];
  protein: string[];
  placed: Record<string, Token>;
};

// The state of a game, kept in this browser.
export class Game {
  private static readonly key = "special-delivery-v2";

  static readonly empty: Progress = {
    solved: {},
    letters: {},
    found: [],
    peptide: [],
    mrna: [],
    protein: [],
    placed: {},
  };

  static load(): Progress {
    try {
      const saved = JSON.parse(localStorage.getItem(Game.key) ?? "{}");
      return { ...Game.empty, ...saved };
    } catch {
      return Game.empty;
    }
  }

  static save(progress: Progress) {
    try {
      localStorage.setItem(Game.key, JSON.stringify(progress));
    } catch {}
  }

  static async ask(body: object) {
    const response = await fetch("/api/special-delivery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error("Request failed");
    return response.json();
  }
}
