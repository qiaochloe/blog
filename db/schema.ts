import type { Chapter, Definition, Part } from "../app/daily/reading/ReadClient";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTableCreator,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// Production uses prod_ tables. Local runs and preview deployments use dev_
// tables. Set DB_ENV=prod to point a local script at production.
export class DbEnv {
  static readonly current =
    process.env.DB_ENV ??
    (process.env.VERCEL_ENV === "production" ? "prod" : "dev");

  static readonly prefix = `${DbEnv.current}_`;
}

const table = pgTableCreator((name) => `${DbEnv.prefix}${name}`);

export const users = table("users", {
  pin: text().primaryKey(),
  name: text().notNull(),
});

// Questions, shared by everyone. A card with a date is the daily question for
// that day and stays hidden until then. Past dailies and cards with no date are
// extras. Cards are only appended, never reordered or deleted.
// kind is free text such as note, leetcode or proof.
export const cards = table(
  "cards",
  {
    id: text().primaryKey(),
    position: integer().generatedAlwaysAsIdentity(),
    date: date(),
    kind: text().notNull(),
    note: text(),
    topic: text().notNull(),
    question: text().notNull(),
    answer: text(),
    points: text().array().notNull().default([]),
    link: text(),
  },
  (t) => [uniqueIndex().on(t.date)],
);

export const answers = table(
  "answers",
  {
    pin: text()
      .notNull()
      .references(() => users.pin),
    cardId: text()
      .notNull()
      .references(() => cards.id),
    date: date().notNull(),
    answer: text().notNull(),
  },
  (t) => [primaryKey({ columns: [t.pin, t.cardId] })],
);

// Novels on the reading page. Each belongs to the pin that added it and is
// never shown to anyone else. locked means the later chapters are paid.
export const books = table(
  "books",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    pin: text()
      .notNull()
      .references(() => users.pin),
    url: text().notNull(),
    title: text().notNull(),
    author: text().notNull(),
    locked: boolean().notNull(),
  },
  (t) => [uniqueIndex().on(t.pin, t.url)],
);

// Free chapters of a novel. paragraphs is null until the chapter is opened.
// glossed is the same text split into words with their definitions, kept so
// the dictionary is searched once per chapter.
// stoppedAt is the paragraph of the last word saved, until the chapter is finished.
// savedAt is when that was. The latest one in a book is the reader's bookmark.
export const chapters = table(
  "chapters",
  {
    bookId: integer()
      .notNull()
      .references(() => books.id),
    number: integer().notNull(),
    title: text().notNull(),
    url: text().notNull(),
    paragraphs: text().array(),
    glossed: jsonb().$type<Pick<Chapter, "paragraphs" | "entries">>(),
    readOn: date(),
    stoppedAt: integer(),
    savedAt: timestamp({ withTimezone: true }),
    // Whether the daily run has looked for terms in it.
    scanned: boolean().notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.bookId, t.number] })],
);

// Words highlighted while reading. entries is what the dictionary says, and
// sentence is where the word was found.
// state is the scheduler's memory of the word, null until the first review.
// removed is the day it was taken out of review, or null. The row stays, since
// its reviews mark days on the calendar.
export const words = table(
  "words",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    pin: text()
      .notNull()
      .references(() => users.pin),
    word: text().notNull(),
    entries: jsonb().$type<Definition[]>().notNull(),
    sentence: text().notNull(),
    bookId: integer()
      .notNull()
      .references(() => books.id),
    chapter: integer().notNull(),
    added: date().notNull(),
    due: date().notNull(),
    state: jsonb(),
    removed: date(),
  },
  (t) => [uniqueIndex().on(t.pin, t.word)],
);

// Every word review. rating runs from 1 for forgot to 4 for easy.
export const wordReviews = table("word_reviews", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  wordId: integer()
    .notNull()
    .references(() => words.id),
  date: date().notNull(),
  rating: integer().notNull(),
});

// More sentences for a word, written by the daily run in the sense the novel used
// and shown in id order, so later reviews are not of the novel's sentence.
export const sentences = table(
  "sentences",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    wordId: integer()
      .notNull()
      .references(() => words.id),
    text: text().notNull(),
  },
  (t) => [uniqueIndex().on(t.wordId, t.text)],
);

// CC-CEDICT, loaded by scripts/load-dict.mts.
export const dict = table(
  "dict",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    simplified: text().notNull(),
    pinyin: text().notNull(),
    definitions: text().array().notNull(),
  },
  (t) => [index().on(t.simplified)],
);

// Meanings from Wiktionary that CC-CEDICT lacks, loaded by load-wiktionary.mts.
// They are slang and fiction senses, and words it has no entry for. Kept apart
// from dict so they never decide how text is split into words.
export const wiktionary = table(
  "wiktionary",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    simplified: text().notNull(),
    pinyin: text().notNull(),
    definitions: text().array().notNull(),
  },
  (t) => [index().on(t.simplified)],
);

// Slang, story terms and names in a book, with what they mean there. Written by
// the daily run before the chapter is read.
export const terms = table(
  "terms",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    bookId: integer()
      .notNull()
      .references(() => books.id),
    word: text().notNull(),
    pinyin: text().notNull(),
    meaning: text().notNull(),
  },
  (t) => [uniqueIndex().on(t.bookId, t.word)],
);

// How characters are built, loaded by scripts/load-origins.mts and shared by
// everyone. history is the dataset's own words. note is written by the daily run.
// It is null until then, and empty when the parts explain the character.
export const characters = table("characters", {
  character: text().primaryKey(),
  pinyin: text(),
  parts: jsonb().$type<Part[]>().notNull(),
  history: text(),
  note: text(),
});
