import { asc, eq, inArray, sql } from "drizzle-orm";
import { terms, wiktionary } from "db/schema";
import { ReviewDb } from "app/daily/ReviewDb";
import type { Definition } from "./ReadClient";

type Term = typeof terms.$inferSelect;
type Word = { word: string; bookId: number | null; entries: Definition[] };

// Adds meanings that CC-CEDICT lacks. They are looked up each time, so words
// saved before a meaning was written get it too.
export class Meanings {
  static async terms(bookId: number): Promise<Term[]> {
    return ReviewDb.db().select().from(terms).where(eq(terms.bookId, bookId));
  }

  // The entries of each word, with the story's meaning first and Wiktionary's
  // last. known is the book's terms if they are already loaded. A phrase split
  // into parts loses them once it has a meaning of its own.
  static async add(words: Word[], known?: Term[]): Promise<Definition[][]> {
    if (words.length === 0) return [];
    const texts = Array.from(
      new Set(words.flatMap((w) => [w.word, ...w.entries.flatMap((e) => e.part ?? [])])),
    );
    const books = Array.from(new Set(words.flatMap((w) => w.bookId ?? [])));
    const [written, listed] = await Promise.all([
      known ??
        (books.length > 0
          ? ReviewDb.db()
              .select()
              .from(terms)
              .where(inArray(terms.bookId, books))
          : []),
      ReviewDb.db()
        .select()
        .from(wiktionary)
        .where(sql`${wiktionary.simplified} = any(${sql.param(texts)})`)
        .orderBy(asc(wiktionary.id)),
    ]);
    return words.map(({ word, bookId, entries }) => {
      const story: Definition[] = written
        .filter((t) => t.word === word && t.bookId === bookId)
        .map((t) => ({
          pinyin: t.pinyin,
          definitions: [t.meaning],
          source: "story",
        }));
      const more = Meanings.from(listed, word);
      if (story.length + more.length > 0) {
        return [...story, ...entries.filter((e) => !e.part), ...more];
      }
      // Each part's own meanings go after its last entry.
      return entries.flatMap((entry, i) => {
        const { part } = entry;
        if (!part || entries[i + 1]?.part === part) return [entry];
        return [entry, ...Meanings.from(listed, part).map((e) => ({ ...e, part }))];
      });
    });
  }

  private static from(
    listed: (typeof wiktionary.$inferSelect)[],
    word: string,
  ): Definition[] {
    return listed
      .filter((w) => w.simplified === word)
      .map(({ pinyin, definitions }) => ({
        pinyin,
        definitions,
        source: "wiktionary",
      }));
  }
}
