import { Character, Highlight, Origins } from "./ReadClient";

// A word being highlighted now, or one saved before.
export type Token = {
  text: string;
  word: boolean;
  mark: "now" | "past" | null;
};

// Words to mark in a chapter. Phrases are the ones that are no single token.
export type Marks = { words: Set<string>; phrases: string[] };

// Finds sentences and highlights within a paragraph.
export class Passage {
  static readonly han = /\p{Script=Han}/u;
  static readonly maxPhrase = 20;

  // The sentence around a position, with its closing quote marks.
  static sentence(paragraph: string, at: number): string {
    const pattern = /[^。！？…!?]*[。！？…!?]*[”’」』）]*/g;
    for (const match of Array.from(paragraph.matchAll(pattern))) {
      const end = match.index! + match[0].length;
      if (at < end) return match[0].trim();
    }
    return paragraph;
  }

  // The characters of a word in order. One with no origin is left out.
  static characters(word: string, origins: Origins): Character[] {
    const unique = Array.from(new Set(Array.from(word)));
    return unique.flatMap((c) => origins[c] ?? []);
  }

  static marks(chapter: string[][], words: string[]): Marks {
    const tokens = new Set(chapter.flat());
    return {
      words: new Set(words),
      phrases: words.filter((w) => !tokens.has(w)),
    };
  }

  // Tokens with their marks.
  static tokens(tokens: string[], now: Marks, past: Marks): Token[] {
    const isNow = Passage.covered(tokens, now);
    const isPast = Passage.covered(tokens, past);
    return tokens.map((text, i) => ({
      text,
      word: Passage.han.test(text),
      mark: isNow[i] ? "now" : isPast[i] ? "past" : null,
    }));
  }

  // Whether each token is marked. A word is marked where it is a whole token,
  // and a phrase wherever it appears.
  private static covered(tokens: string[], marks: Marks): boolean[] {
    const paragraph = tokens.join("");
    const ranges = marks.phrases.flatMap((phrase) => {
      const found: [number, number][] = [];
      let at = paragraph.indexOf(phrase);
      while (at >= 0) {
        found.push([at, at + phrase.length]);
        at = paragraph.indexOf(phrase, at + phrase.length);
      }
      return found;
    });
    let start = 0;
    return tokens.map((text) => {
      const [from, to] = [start, (start += text.length)];
      return (
        marks.words.has(text) || ranges.some(([a, b]) => from < b && to > a)
      );
    });
  }
}

// Highlights not yet submitted, kept in this browser so a reload does not
// lose them.
export class Draft {
  constructor(
    readonly book: number,
    readonly chapter: number,
  ) {}

  private get key() {
    return `read-draft-${this.book}-${this.chapter}`;
  }

  load(): Highlight[] {
    try {
      return JSON.parse(localStorage.getItem(this.key) ?? "[]");
    } catch {
      return [];
    }
  }

  save(highlights: Highlight[]) {
    try {
      if (highlights.length === 0) localStorage.removeItem(this.key);
      else localStorage.setItem(this.key, JSON.stringify(highlights));
    } catch {}
  }
}
