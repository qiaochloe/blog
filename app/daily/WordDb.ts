import type { Grade } from "ts-fsrs";
import { and, asc, eq, lte, min } from "drizzle-orm";
import { books, chapters, wordReviews, words } from "db/schema";
import { CharacterDb } from "./CharacterDb";
import { Passage } from "./reading/Passage";
import { ReviewDb } from "./ReviewDb";
import { ReviewStore } from "./ReviewStore";
import { ListedWord, WordCard } from "./ReviewUser";
import { WordScheduler } from "./WordScheduler";

// Days with a review, and spans when a word was due. A span ends the day the word
// was reviewed, or is null if it still waits.
type WordHistory = {
  reviewed: string[];
  waits: { from: string; to: string | null }[];
};

// Server side queries for word reviews.
export class WordDb {
  // New words started per day. The rest wait, so reviews do not pile up.
  static readonly newPerDay = 10;

  // Days with a word review, and when each word was waiting for one. Past due
  // dates are not stored, so they are worked out again from the ratings.
  static async history(pin: string): Promise<WordHistory> {
    const [saved, reviews] = await Promise.all([
      ReviewDb.db()
        .select({ id: words.id, added: words.added, due: words.due })
        .from(words)
        .where(eq(words.pin, pin)),
      ReviewDb.db()
        .select({
          wordId: wordReviews.wordId,
          date: wordReviews.date,
          rating: wordReviews.rating,
        })
        .from(wordReviews)
        .innerJoin(words, eq(words.id, wordReviews.wordId))
        .where(eq(words.pin, pin))
        .orderBy(asc(wordReviews.id)),
    ]);
    const waits: WordHistory["waits"] = [];
    for (const word of saved) {
      let state: unknown = null;
      let due = ReviewStore.addDays(word.added, 1);
      for (const { wordId, date, rating } of reviews) {
        if (wordId !== word.id) continue;
        waits.push({ from: due, to: date });
        ({ state, due } = WordScheduler.next(state, date, rating as Grade));
      }
      waits.push({ from: word.due, to: null });
    }
    return {
      reviewed: Array.from(new Set(reviews.map((r) => r.date))),
      waits,
    };
  }

  // Whether a date had no words to review.
  static free({ reviewed, waits }: WordHistory, date: string): boolean {
    return (
      !reviewed.includes(date) &&
      !waits.some(({ from, to }) => from <= date && (!to || date < to))
    );
  }

  // Every word, in reading order.
  static async list(pin: string): Promise<ListedWord[]> {
    const rows = await ReviewDb.db()
      .select({
        id: words.id,
        word: words.word,
        entries: words.entries,
        sentence: words.sentence,
        bookId: words.bookId,
        book: books.title,
        chapter: words.chapter,
        chapterTitle: chapters.title,
        due: words.due,
        state: words.state,
      })
      .from(words)
      .innerJoin(books, eq(books.id, words.bookId))
      .innerJoin(
        chapters,
        and(
          eq(chapters.bookId, words.bookId),
          eq(chapters.number, words.chapter),
        ),
      )
      .where(eq(words.pin, pin))
      .orderBy(asc(words.bookId), asc(words.chapter), asc(words.id));
    return rows.map(({ state, ...word }) => ({
      ...word,
      progress: WordScheduler.progress(state, word.due),
    }));
  }

  // Every word with the day it was first saved.
  static async saved(pin: string) {
    const rows = await ReviewDb.db()
      .select({
        word: words.word,
        added: words.added,
        state: words.state,
        due: words.due,
      })
      .from(words)
      .where(eq(words.pin, pin));
    return rows.map(({ word, added, state, due }) => ({
      word,
      added,
      known: WordScheduler.progress(state, due) === 1,
    }));
  }

  // Words whose first review was on this date.
  private static async started(pin: string, date: string): Promise<number> {
    const rows = await ReviewDb.db()
      .select({ id: wordReviews.wordId })
      .from(wordReviews)
      .innerJoin(words, eq(words.id, wordReviews.wordId))
      .where(eq(words.pin, pin))
      .groupBy(wordReviews.wordId)
      .having(eq(min(wordReviews.date), date));
    return rows.length;
  }

  // Words to review on a date, seen before first and then new ones.
  static async due(pin: string, date: string): Promise<WordCard[]> {
    const [rows, started] = await Promise.all([
      ReviewDb.db()
        .select()
        .from(words)
        .where(and(eq(words.pin, pin), lte(words.due, date)))
        .orderBy(asc(words.due), asc(words.id)),
      WordDb.started(pin, date),
    ]);
    const seen = rows.filter((w) => w.state !== null);
    const fresh = rows
      .filter((w) => w.state === null)
      .slice(0, Math.max(0, WordDb.newPerDay - started));
    const cards = [...seen, ...fresh];
    const origins = await CharacterDb.find(cards.map((w) => w.word));
    return cards.map((w) => ({
      id: w.id,
      word: w.word,
      entries: w.entries,
      sentence: w.sentence,
      characters: Passage.characters(w.word, origins),
      gaps: WordScheduler.gaps(w.state, date),
    }));
  }

  // Saves a review and sets the next due date. Returns false if the word is
  // not this person's or is not due, such as after a double click.
  static async grade(
    pin: string,
    wordId: number,
    date: string,
    rating: Grade,
  ): Promise<boolean> {
    const db = ReviewDb.db();
    const mine = and(eq(words.id, wordId), eq(words.pin, pin));
    const [word] = await db.select().from(words).where(mine);
    if (!word || word.due > date) return false;

    const next = WordScheduler.next(word.state, date, rating);
    const updated = await db
      .update(words)
      .set(next)
      .where(and(mine, eq(words.due, word.due)))
      .returning({ id: words.id });
    if (updated.length === 0) return false;

    await db.insert(wordReviews).values({ wordId, date, rating });
    return true;
  }
}
