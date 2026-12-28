import { Card, createEmptyCard, fsrs, Grade } from "ts-fsrs";
import { ReviewStore } from "./ReviewStore";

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

  // Progress runs between these two stabilities. Stability is about how many
  // days pass before the chance of recall falls to 90%.
  static readonly forgottenDays = 0.1;
  static readonly knownDays = 21;

  // How well a word is known, from 0 for forgotten to 1 for known, or null
  // before the first review. The scale is logarithmic because stability grows by
  // multiples. A word highlighted again is due sooner than its last review set,
  // so it is at most halfway.
  static progress(state: unknown, due: string): number | null {
    if (!state) return null;
    const card = state as { stability: number; due: string };
    const { forgottenDays, knownDays } = WordScheduler;
    const progress =
      Math.log(card.stability / forgottenDays) /
      Math.log(knownDays / forgottenDays);
    const most = due < card.due.slice(0, 10) ? 0.5 : 1;
    return Math.min(most, Math.max(0, progress));
  }
}
