import { Card, createEmptyCard, fsrs, Grade } from "ts-fsrs";
import { ReviewStore } from "./ReviewStore";

export type Level = "new" | "learning" | "familiar" | "known";

// Decides when a word comes back, using FSRS. Every gap is at least a day.
export class WordScheduler {
  static readonly fsrs = fsrs({ enable_short_term: false, enable_fuzz: false });

  // Forgot, hard, good and easy, as FSRS numbers them.
  static readonly ratings: Grade[] = [1, 2, 3, 4];

  static isRating(value: unknown): value is Grade {
    return WordScheduler.ratings.includes(value as Grade);
  }

  // The state to store and the next due date after a review.
  static next(state: unknown, date: string, rating: Grade) {
    const now = new Date(`${date}T00:00:00Z`);
    const card = (state as Card | null) ?? createEmptyCard(now);
    const next = WordScheduler.fsrs.next(card, now, rating).card;
    return { state: next, due: next.due.toISOString().slice(0, 10) };
  }

  // Days until the word comes back, for each rating.
  static gaps(state: unknown, date: string): number[] {
    return WordScheduler.ratings.map((rating) =>
      ReviewStore.daysBetween(
        date,
        WordScheduler.next(state, date, rating).due,
      ),
    );
  }

  // A word is familiar, then known, when its reviews are this many days apart.
  static readonly familiarGap = 7;
  static readonly knownGap = 21;

  // How well a word is known. A known word that is highlighted again is due
  // sooner than its last review set, so it goes back to learning.
  static level(state: unknown, due: string): Level {
    if (!state) return "new";
    const card = state as { scheduled_days: number; due: string };
    if (due < card.due.slice(0, 10)) return "learning";
    if (card.scheduled_days >= WordScheduler.knownGap) return "known";
    if (card.scheduled_days >= WordScheduler.familiarGap) return "familiar";
    return "learning";
  }
}
