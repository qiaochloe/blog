// part is set when a phrase has no entry of its own and this is one word in it.
// source is set when the meaning is not from CC-CEDICT. A story meaning was
// written for the book the word is in.
export type Definition = {
  pinyin: string;
  definitions: string[];
  part?: string;
  source?: "story" | "wiktionary";
};

export type Role =
  | "meaning"
  | "sound"
  | "picture"
  | "shorthand"
  | "marker"
  | "unclear";

// One part of a character. text says what it means or shows, and pinyin is there
// when it gives the sound. more is extra detail that reading leaves out.
export type Part = {
  character: string;
  roles: Role[];
  text?: string;
  pinyin?: string;
  more?: string;
};

// What a character means and how it is built. readings are its dictionary entries,
// and note is there when the parts do not explain it. jyutping is set once it is
// known which word the character is in.
export type Character = {
  character: string;
  pinyin: string | null;
  jyutping?: string;
  readings: Definition[];
  parts: Part[];
  note: string | null;
};

// Characters by themselves, so one shared by many words is sent once.
export type Origins = Record<string, Character>;

export type Book = {
  id: number;
  title: string;
  author: string;
  url: string;
  locked: boolean;
  total: number;
  // The chapter with the last saved word, or the next unread one once that is
  // finished. Null when the book is finished.
  current: number | null;
  // Its title, and whether the reader stopped partway in it.
  chapter: string | null;
  started: boolean;
  // When a word was last saved, in seconds.
  lastSaved: number | null;
  // The last day a chapter was finished.
  lastRead: string | null;
};

export type ChapterTitle = {
  number: number;
  title: string;
  readOn: string | null;
};

// The next chapter to read in a book. started means the reader stopped partway,
// and excerpt is the next lines, or empty when the chapter was never opened.
export type Preview = {
  book: number;
  number: number;
  chapter: string;
  started: boolean;
  excerpt: string;
};

export type Chapter = {
  number: number;
  title: string;
  readOn: string | null;
  // The paragraph to resume from, which has the last saved word.
  stoppedAt: number | null;
  // Paragraphs split into words.
  paragraphs: string[][];
  entries: Record<string, Definition[]>;
  // Slang, story terms and names in this chapter.
  terms: string[];
  // Cantonese for every word with entries.
  jyutping: Record<string, string>;
  origins: Origins;
  // Words in this chapter that were saved before and are not known yet.
  past: string[];
  // Every word in this chapter that was saved before, known or not.
  saved: string[];
};

// paragraph is where in the chapter the word was highlighted.
export type Highlight = { word: string; sentence: string; paragraph?: number };

// Requests from the reading page. Each returns its data or an error message.
export class ReadClient {
  // How many meanings of a character show while reading or in a long phrase.
  static readonly meanings = 3;

  // Saving this many new words in a day counts as reading that day.
  static readonly wordGoal = 10;

  private static async send<T>(path: string, body?: object): Promise<T> {
    const res = await fetch(`/api/daily/reading/${path}`, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
    return data;
  }

  static add(url: string) {
    return ReadClient.send<{ id: number }>("books", { url });
  }

  static define(book: number, text: string) {
    return ReadClient.send<{ entries: Definition[]; jyutping: string }>(
      `define?book=${book}&text=${encodeURIComponent(text)}`,
    );
  }

  // Saves words. The last one is where to resume, unless the chapter is finished.
  static submit(
    book: number,
    number: number,
    date: string,
    words: Highlight[],
    finished: boolean,
  ) {
    const body = { book, number, date, words, finished };
    return ReadClient.send<{ ok: true }>("submit", body);
  }
}
