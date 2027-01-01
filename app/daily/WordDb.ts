import type { Grade } from "ts-fsrs";
import { and, asc, count, eq, inArray, isNull, lte, min } from "drizzle-orm";
import { books, chapters, sentences, wordReviews, words } from "db/schema";
import { CharacterDb } from "./CharacterDb";
import { Jyutping } from "./reading/Jyutping";
import { Meanings } from "./reading/Meanings";
import { Passage } from "./reading/Passage";
import { ReviewDb } from "./ReviewDb";
import { ReviewStore } from "./ReviewStore";
import { ListedWord, WordCard } from "./ReviewUser";
import { WordScheduler } from "./WordScheduler";

// Days with a review, and spans when a word was due. A span ends the day the word
// was reviewed or removed, or is null if it still waits. fresh is for the wait
// before a word's first review.
export type WordHistory = {
  reviewed: string[];
  waits: { from: string; to: string | null; fresh: boolean }[];
};

// Server side queries for word reviews.
export class WordDb {
  // New words started per day. The rest wait, so reviews do not pile up. Asking
  // for more brings this many at a time.
  static readonly newPerDay = 10;

  // Days with a word review, and when each word was waiting for one. Past due
  // dates are not stored, so they are worked out again from the ratings.
  static async history(pin: string): Promise<WordHistory> {
    const [saved, reviews] = await Promise.all([
      ReviewDb.db()
        .select({
          id: words.id,
          added: words.added,
          due: words.due,
          removed: words.removed,
        })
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
      let fresh = true;
      for (const { wordId, date, rating } of reviews) {
        if (wordId !== word.id) continue;
        waits.push({ from: due, to: date, fresh });
        fresh = false;
        ({ state, due } = WordScheduler.next(state, date, rating as Grade));
      }
      waits.push({ from: word.due, to: word.removed, fresh });
    }
    return {
      reviewed: Array.from(new Set(reviews.map((r) => r.date))),
      waits,
    };
  }

  // Whether no words were left at the end of a date. New words past the daily
  // number can wait, as they do in a review.
  static finished({ waits }: WordHistory, date: string): boolean {
    const left = waits.filter(({ from, to }) => from <= date && (!to || date < to));
    const started = waits.filter((w) => w.fresh && w.to === date).length;
    return started >= WordDb.newPerDay
      ? left.every((w) => w.fresh)
      : left.length === 0;
  }

  // Every word still in review, in reading order.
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
      .where(and(eq(words.pin, pin), isNull(words.removed)))
      .orderBy(asc(words.bookId), asc(words.chapter), asc(words.id));
    const meanings = await Meanings.add(rows);
    return rows.map(({ state, ...word }, i) => ({
      ...word,
      entries: meanings[i],
      jyutping: Jyutping.of(word.word),
      progress: WordScheduler.progress(state, word.due),
    }));
  }

  // Every word with the day it was first saved, including removed ones.
  static async saved(pin: string) {
    const rows = await ReviewDb.db()
      .select({
        word: words.word,
        added: words.added,
        state: words.state,
        due: words.due,
        removed: words.removed,
      })
      .from(words)
      .where(eq(words.pin, pin))
      .orderBy(asc(words.id));
    return rows.map(({ word, added, state, due, removed }) => ({
      word,
      added,
      removed: removed !== null,
      known: WordScheduler.progress(state, due) === 1,
    }));
  }

  // New words used up on this date, which are those first reviewed or removed
  // before any review. Without the removed ones, more would take their place and
  // reopen a finished day.
  private static async started(pin: string, date: string): Promise<number> {
    const [reviewed, [removed]] = await Promise.all([
      ReviewDb.db()
        .select({ id: wordReviews.wordId })
        .from(wordReviews)
        .innerJoin(words, eq(words.id, wordReviews.wordId))
        .where(eq(words.pin, pin))
        .groupBy(wordReviews.wordId)
        .having(eq(min(wordReviews.date), date)),
      ReviewDb.db()
        .select({ count: count() })
        .from(words)
        .where(
          and(
            eq(words.pin, pin),
            eq(words.removed, date),
            isNull(words.state),
          ),
        ),
    ]);
    return reviewed.length + removed.count;
  }

  // Everything due on a date, seen before and new.
  private static async ready(pin: string, date: string) {
    const rows = await ReviewDb.db()
      .select()
      .from(words)
      .where(
        and(eq(words.pin, pin), lte(words.due, date), isNull(words.removed)),
      )
      .orderBy(asc(words.due), asc(words.id));
    return {
      seen: rows.filter((w) => w.state !== null),
      fresh: rows.filter((w) => w.state === null),
    };
  }

  // Sentences in the order to ask with. The first review uses the novel's, and
  // each later one uses the next written one. Retries go backward from there, so
  // they do not use up the sentence for the next review.
  private static rotation(
    original: string,
    written: string[],
    reviews: number,
  ): string[] {
    const back = [...written].reverse();
    if (reviews === 0 || back.length === 0) return [original, ...back];
    const start = back.length - 1 - ((reviews - 1) % back.length);
    return [...back.slice(start), ...back.slice(0, start)];
  }

  private static async cards(
    rows: (typeof words.$inferSelect)[],
    date: string,
  ): Promise<WordCard[]> {
    if (rows.length === 0) return [];
    const ids = rows.map((w) => w.id);
    const [origins, meanings, written, reviews] = await Promise.all([
      CharacterDb.find(rows.map((w) => w.word)),
      Meanings.add(rows),
      ReviewDb.db()
        .select({ wordId: sentences.wordId, text: sentences.text })
        .from(sentences)
        .where(inArray(sentences.wordId, ids))
        .orderBy(asc(sentences.id)),
      ReviewDb.db()
        .select({ wordId: wordReviews.wordId, count: count() })
        .from(wordReviews)
        .where(inArray(wordReviews.wordId, ids))
        .groupBy(wordReviews.wordId),
    ]);
    const jyutping = Jyutping.all(rows.map((w) => w.word));
    return rows.map((w, i) => ({
      id: w.id,
      word: w.word,
      entries: meanings[i],
      jyutping: jyutping[w.word],
      sentence: w.sentence,
      sentences: WordDb.rotation(
        w.sentence,
        written.filter((s) => s.wordId === w.id).map((s) => s.text),
        reviews.find((r) => r.wordId === w.id)?.count ?? 0,
      ),
      characters: Passage.characters(
        w.word,
        origins,
        meanings[i],
        jyutping[w.word],
      ),
      gaps: WordScheduler.gaps(w.state, date),
    }));
  }

  // Words to review on a date, seen before first and then new ones. waiting is
  // whether there are new words past the daily number.
  static async due(
    pin: string,
    date: string,
  ): Promise<{ cards: WordCard[]; waiting: boolean }> {
    const [{ seen, fresh }, started] = await Promise.all([
      WordDb.ready(pin, date),
      WordDb.started(pin, date),
    ]);
    const left = Math.max(0, WordDb.newPerDay - started);
    return {
      cards: await WordDb.cards([...seen, ...fresh.slice(0, left)], date),
      waiting: fresh.length > left,
    };
  }

  // The next new words, for someone who has finished the daily number.
  static async more(pin: string, date: string): Promise<WordCard[]> {
    const { fresh } = await WordDb.ready(pin, date);
    return WordDb.cards(fresh.slice(0, WordDb.newPerDay), date);
  }

  // Takes a word out of review on a date, or puts it back if the date is null.
  // Returns false if the word is not this person's.
  static async remove(
    pin: string,
    wordId: number,
    removed: string | null,
  ): Promise<boolean> {
    const updated = await ReviewDb.db()
      .update(words)
      .set({ removed })
      .where(and(eq(words.id, wordId), eq(words.pin, pin)))
      .returning({ id: words.id });
    return updated.length > 0;
  }

  // Saves a review and sets the next due date. Returns false if the word is
  // not this person's, was removed or is not due, such as after a double click.
  static async grade(
    pin: string,
    wordId: number,
    date: string,
    rating: Grade,
  ): Promise<boolean> {
    const db = ReviewDb.db();
    const mine = and(
      eq(words.id, wordId),
      eq(words.pin, pin),
      isNull(words.removed),
    );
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
