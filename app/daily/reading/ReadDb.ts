import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  isNotNull,
  sql,
  type AnyColumn,
  type SQL,
} from "drizzle-orm";
import { books, chapters, dict, words } from "db/schema";
import { CharacterDb } from "app/daily/CharacterDb";
import { ReviewDb } from "app/daily/ReviewDb";
import { ReviewStore } from "app/daily/ReviewStore";
import type { Today } from "app/daily/ReviewUser";
import { WordDb } from "app/daily/WordDb";
import {
  Book,
  Chapter,
  ChapterTitle,
  Definition,
  Highlight,
  Preview,
  ReadClient,
} from "./ReadClient";
import { Jyutping } from "./Jyutping";
import { Meanings } from "./Meanings";
import { Listing, NovelError, NovelSource } from "./NovelSource";
import { Passage } from "./Passage";
import { Segmenter } from "./Segmenter";

// Server side queries for the reading page. Every book query takes a pin, so
// no one can reach another person's book.
export class ReadDb {
  // The current chapter is the one with the last saved word. Once that one is
  // finished it is the next unread one, or the first unread one if none follow.
  static async books(pin: string, id?: number): Promise<Book[]> {
    const db = ReviewDb.db();
    const mark = db
      .selectDistinctOn([chapters.bookId], {
        bookId: chapters.bookId,
        number: chapters.number,
        savedAt: chapters.savedAt,
      })
      .from(chapters)
      .where(isNotNull(chapters.savedAt))
      .orderBy(asc(chapters.bookId), desc(chapters.savedAt))
      .as("mark");
    const marked = sql`(${chapters.number} = ${mark.number} and ${chapters.stoppedAt} is not null)`;
    const current = <T>(value: SQL | AnyColumn) =>
      sql<T>`(array_agg(${value} order by ${marked} desc nulls last, ${chapters.number} > ${mark.number} desc nulls last, ${chapters.number}) filter (where ${chapters.readOn} is null or ${marked}))[1]`;
    return db
      .select({
        id: books.id,
        title: books.title,
        author: books.author,
        url: books.url,
        locked: books.locked,
        total: count(chapters.number),
        current: current<number | null>(chapters.number),
        chapter: current<string | null>(chapters.title),
        started: sql<boolean>`${current(chapters.stoppedAt)} is not null`,
        lastSaved: sql<
          number | null
        >`extract(epoch from ${mark.savedAt})::float8`,
        lastRead: sql<string | null>`max(${chapters.readOn})::text`,
      })
      .from(books)
      .innerJoin(chapters, eq(chapters.bookId, books.id))
      .leftJoin(mark, eq(mark.bookId, books.id))
      .where(and(eq(books.pin, pin), id ? eq(books.id, id) : undefined))
      .groupBy(books.id, mark.number, mark.savedAt)
      .orderBy(asc(books.id));
  }

  // The novels added most recently, for the sidebar.
  static async novels(pin: string) {
    return ReviewDb.db()
      .select({ id: books.id, title: books.title })
      .from(books)
      .where(eq(books.pin, pin))
      .orderBy(desc(books.id))
      .limit(5);
  }

  static async book(pin: string, id: number): Promise<Book | null> {
    return (await ReadDb.books(pin, id))[0] ?? null;
  }

  // Days a chapter was finished or enough new words were saved.
  static async dates(pin: string): Promise<string[]> {
    const [finished, saved] = await Promise.all([
      ReviewDb.db()
        .selectDistinct({ date: sql<string>`${chapters.readOn}::text` })
        .from(chapters)
        .innerJoin(books, eq(books.id, chapters.bookId))
        .where(and(eq(books.pin, pin), isNotNull(chapters.readOn))),
      ReviewDb.db()
        .select({ date: words.added })
        .from(words)
        .where(eq(words.pin, pin))
        .groupBy(words.added)
        .having(gte(count(), ReadClient.wordGoal)),
    ]);
    return Array.from(new Set([...finished, ...saved].map((r) => r.date)));
  }

  // The current chapter in the book with the last saved word. Books with no saved
  // words come after, by when they were last read.
  static async next(pin: string): Promise<Omit<Today["reading"], "done">> {
    const all = await ReadDb.books(pin);
    const [book] = all
      .filter((b) => b.current !== null)
      .sort(
        (a, b) =>
          (b.lastSaved ?? 0) - (a.lastSaved ?? 0) ||
          (b.lastRead ?? "").localeCompare(a.lastRead ?? ""),
      );
    const preview = book && (await ReadDb.preview(book));
    return {
      books: all.length,
      next: preview ? { ...preview, title: book.title } : null,
    };
  }

  // The current chapter of a book, or null when the book is finished.
  private static async preview(book: Book): Promise<Preview | null> {
    if (book.current === null) return null;
    const [row] = await ReviewDb.db()
      .select({
        chapter: chapters.title,
        paragraphs: chapters.paragraphs,
        stoppedAt: chapters.stoppedAt,
      })
      .from(chapters)
      .where(
        and(eq(chapters.bookId, book.id), eq(chapters.number, book.current)),
      );
    const from = row.stoppedAt ?? 0;
    return {
      book: book.id,
      number: book.current,
      chapter: row.chapter,
      started: row.stoppedAt !== null,
      excerpt: (row.paragraphs ?? []).slice(from, from + 4).join(" "),
    };
  }

  // A book with its chapter titles and the next one to read. A finished book is
  // checked for new chapters first. If the novel site is down, the list shows as
  // it was.
  static async contents(
    pin: string,
    id: number,
  ): Promise<{
    book: Book;
    chapters: ChapterTitle[];
    next: Preview | null;
  } | null> {
    let book = await ReadDb.book(pin, id);
    if (!book) return null;
    if (book.current === null) {
      await ReadDb.add(pin, book.url).catch((e) => {
        if (!(e instanceof NovelError)) throw e;
      });
      book = (await ReadDb.book(pin, id)) ?? book;
    }
    const [rows, next] = await Promise.all([
      ReviewDb.db()
        .select({
          number: chapters.number,
          title: chapters.title,
          readOn: chapters.readOn,
        })
        .from(chapters)
        .where(eq(chapters.bookId, id))
        .orderBy(asc(chapters.number)),
      ReadDb.preview(book),
    ]);
    return { book, chapters: rows, next };
  }

  // Adds a book from a link to it or to one of its chapters. Adding it again
  // picks up new chapters.
  static async add(pin: string, link: string): Promise<number> {
    const { source, home } = NovelSource.find(link);
    const listing = await source.book(home);
    const { title, author, locked } = listing;
    const [{ id }] = await ReviewDb.db()
      .insert(books)
      .values({ pin, url: home, title, author, locked })
      .onConflictDoUpdate({
        target: [books.pin, books.url],
        set: { title, author, locked },
      })
      .returning({ id: books.id });
    await ReadDb.list(id, listing);
    return id;
  }

  private static async list(bookId: number, listing: Listing) {
    const rows = listing.chapters.map((c, i) => ({
      ...c,
      bookId,
      number: i + 1,
    }));
    for (let i = 0; i < rows.length; i += 1000) {
      await ReviewDb.db()
        .insert(chapters)
        .values(rows.slice(i, i + 1000))
        .onConflictDoNothing();
    }
  }

  private static mine(pin: string, bookId: number, number: number) {
    return and(
      eq(books.pin, pin),
      eq(chapters.bookId, bookId),
      eq(chapters.number, number),
    );
  }

  private static async row(pin: string, bookId: number, number: number) {
    const rows = await ReviewDb.db()
      .select({ chapter: chapters })
      .from(chapters)
      .innerJoin(books, eq(books.id, chapters.bookId))
      .where(ReadDb.mine(pin, bookId, number));
    return rows[0]?.chapter ?? null;
  }

  // Leaves out the text, which is large.
  static async title(pin: string, bookId: number, number: number) {
    const rows = await ReviewDb.db()
      .select({ title: chapters.title })
      .from(chapters)
      .innerJoin(books, eq(books.id, chapters.bookId))
      .where(ReadDb.mine(pin, bookId, number));
    return rows[0]?.title ?? null;
  }

  // One chapter with its book, the past words in it, how many words were first
  // saved on a date, and the ones of those still in review.
  static async chapter(
    pin: string,
    bookId: number,
    number: number,
    date: string,
  ): Promise<{
    book: Book;
    chapter: Chapter;
    added: number;
    today: string[];
  } | null> {
    const [book, row, saved] = await Promise.all([
      ReadDb.book(pin, bookId),
      ReadDb.row(pin, bookId, number),
      WordDb.saved(pin),
    ]);
    if (!book || !row) return null;
    const { title, readOn, stoppedAt } = row;
    const [glossed, known] = await Promise.all([
      row.glossed ?? ReadDb.gloss(row),
      Meanings.terms(bookId),
    ]);
    const text = glossed.paragraphs.map((p) => p.join("")).join("\n");
    const terms = known.map((t) => t.word).filter((w) => text.includes(w));
    const paragraphs = glossed.paragraphs.map((p) => Segmenter.mark(p, terms));
    const here = saved.filter((w) => text.includes(w.word));
    const added = saved.filter((w) => w.added === date);
    const today = added.filter((w) => !w.removed).map((w) => w.word);
    // A term can be in Latin letters, such as CP.
    const found = Array.from(new Set(paragraphs.flat())).filter(
      (t) => Passage.han.test(t) || terms.includes(t),
    );
    const [origins, meanings] = await Promise.all([
      CharacterDb.find([text, ...today], ReadClient.meanings),
      Meanings.add(
        found.map((word) => ({
          word,
          bookId,
          entries: glossed.entries[word] ?? [],
        })),
        known,
      ),
    ]);
    const entries = Object.fromEntries(
      found.flatMap((word, i) =>
        meanings[i].length > 0 ? [[word, meanings[i]]] : [],
      ),
    );
    return {
      book,
      added: added.length,
      today,
      chapter: {
        number,
        title,
        readOn,
        stoppedAt,
        paragraphs,
        entries,
        terms: terms.filter((w) => entries[w]),
        jyutping: Jyutping.all(Object.keys(entries)),
        origins,
        past: here.filter((w) => !w.known && !w.removed).map((w) => w.word),
        saved: here.map((w) => w.word),
      },
    };
  }

  // Gets a chapter ready before it is opened. If the novel site is down,
  // opening the chapter tries again.
  static async prepare(pin: string, bookId: number, number: number) {
    const row = await ReadDb.row(pin, bookId, number);
    if (!row || row.glossed) return;
    await ReadDb.gloss(row).catch((e) => {
      if (!(e instanceof NovelError)) throw e;
    });
  }

  // Reads a chapter from the novel site if needed, finds its words in the
  // dictionary and keeps both.
  private static async gloss(row: typeof chapters.$inferSelect) {
    const text =
      row.paragraphs ??
      (await NovelSource.find(row.url).source.chapter(row.url));
    const known = await ReadDb.define(Segmenter.candidates(text));
    const paragraphs = text.map((p) => Segmenter.tokens(p, known));
    const entries: Record<string, Definition[]> = {};
    for (const token of paragraphs.flat()) {
      if (known[token]) entries[token] = known[token];
    }
    const glossed = { paragraphs, entries };
    await ReviewDb.db()
      .update(chapters)
      .set({ paragraphs: text, glossed })
      .where(
        and(eq(chapters.bookId, row.bookId), eq(chapters.number, row.number)),
      );
    return glossed;
  }

  // Dictionary entries by word. The texts go in one array parameter, since a
  // long chapter has more candidates than a query allows parameters.
  static async define(texts: string[]): Promise<Record<string, Definition[]>> {
    const entries: Record<string, Definition[]> = {};
    if (texts.length === 0) return entries;
    const rows = await ReviewDb.db()
      .select()
      .from(dict)
      .where(sql`${dict.simplified} = any(${sql.param(texts)})`)
      .orderBy(asc(dict.id));
    for (const { simplified, pinyin, definitions } of rows) {
      (entries[simplified] ??= []).push({ pinyin, definitions });
    }
    return entries;
  }

  // Entries for words and phrases. A phrase that is not in the dictionary gets
  // the entries of the words in it.
  static async lookup(texts: string[]): Promise<Record<string, Definition[]>> {
    const known = await ReadDb.define([
      ...texts,
      ...Segmenter.candidates(texts),
    ]);
    const parts = (text: string) =>
      Segmenter.tokens(text, known).flatMap((part) =>
        (known[part] ?? []).map((entry) => ({ ...entry, part })),
      );
    return Object.fromEntries(
      texts.map((text) => [text, known[text] ?? parts(text)]),
    );
  }

  // The paragraph a word was highlighted in. One kept in the browser from before
  // paragraphs were recorded is found by its sentence.
  private static paragraph(
    paragraphs: string[],
    { sentence, paragraph }: Highlight,
  ): number {
    if (paragraph !== undefined && paragraphs[paragraph]?.includes(sentence)) {
      return paragraph;
    }
    return Math.max(
      0,
      paragraphs.findIndex((p) => p.includes(sentence)),
    );
  }

  // Puts highlighted words into review from the next day. A word already in
  // review comes back the next day, and so does a removed one. The last word is
  // where to resume, unless the chapter is finished.
  static async submit(
    pin: string,
    bookId: number,
    number: number,
    date: string,
    highlights: Highlight[],
    finished: boolean,
  ) {
    const row = await ReadDb.row(pin, bookId, number);
    if (!row?.paragraphs) throw new NovelError("Chapter not found.");

    const text = row.paragraphs.join("\n");
    const valid = highlights.filter(
      (h) => h.sentence.includes(h.word) && text.includes(h.sentence),
    );
    const found = new Map(valid.map((h) => [h.word, h.sentence]));
    const db = ReviewDb.db();
    if (found.size > 0) {
      const entries = await ReadDb.lookup(Array.from(found.keys()));
      const due = ReviewStore.addDays(date, 1);
      await db
        .insert(words)
        .values(
          Array.from(found, ([word, sentence]) => ({
            pin,
            word,
            sentence,
            bookId,
            chapter: number,
            added: date,
            due,
            entries: entries[word],
          })),
        )
        .onConflictDoUpdate({
          target: [words.pin, words.word],
          set: { due: sql`least(${words.due}, excluded.due)`, removed: null },
        });
    }
    const last = valid[valid.length - 1];
    if (!last && !finished) return;
    await db
      .update(chapters)
      .set({
        ...(last && { savedAt: new Date() }),
        ...(finished
          ? { readOn: row.readOn ?? date, stoppedAt: null }
          : { stoppedAt: ReadDb.paragraph(row.paragraphs, last) }),
      })
      .where(and(eq(chapters.bookId, bookId), eq(chapters.number, number)));
  }
}
