import { Character, Highlight, Origins } from "./ReadClient";

// Part of a token with one mark, which is for a word being highlighted now or one
// saved before. at is where it starts in the token.
export type Piece = {
  text: string;
  at: number;
  mark: "now" | "past" | null;
};

export type Token = { text: string; word: boolean; pieces: Piece[] };

// Words to mark in a chapter. Phrases can start or end inside a token.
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

  // A single character counts as a phrase, so it is also found inside words.
  static marks(chapter: string[][], words: string[]): Marks {
    const tokens = new Set(chapter.flat());
    return {
      words: new Set(words),
      phrases: words.filter((w) => w.length === 1 || !tokens.has(w)),
    };
  }

  // Tokens with their marks.
  static tokens(tokens: string[], now: Marks, past: Marks): Token[] {
    const isNow = Passage.covered(tokens, now);
    const isPast = Passage.covered(tokens, past);
    let start = 0;
    return tokens.map((text) => {
      const pieces: Piece[] = [];
      for (let i = 0; i < text.length; i++) {
        const at = start + i;
        const mark = isNow[at] ? "now" : isPast[at] ? "past" : null;
        const last = pieces[pieces.length - 1];
        if (last?.mark === mark) last.text += text[i];
        else pieces.push({ text: text[i], at: i, mark });
      }
      start += text.length;
      return { text, word: Passage.han.test(text), pieces };
    });
  }

  // The syllables of a piece, from the pinyin of its whole token.
  static pinyin(token: Token, piece: Piece, pinyin: string): string {
    if (piece.text === token.text) return pinyin;
    const from = Array.from(token.text.slice(0, piece.at)).length;
    const to = from + Array.from(piece.text).length;
    return pinyin.split(" ").slice(from, to).join(" ");
  }

  // Whether each character of a paragraph is marked. A word is marked where it is
  // a whole token, and a phrase wherever it appears.
  private static covered(tokens: string[], marks: Marks): boolean[] {
    const paragraph = tokens.join("");
    const covered: boolean[] = new Array(paragraph.length).fill(false);
    for (const phrase of marks.phrases) {
      let at = paragraph.indexOf(phrase);
      while (at >= 0) {
        covered.fill(true, at, at + phrase.length);
        at = paragraph.indexOf(phrase, at + phrase.length);
      }
    }
    let start = 0;
    for (const text of tokens) {
      const end = start + text.length;
      if (marks.words.has(text)) covered.fill(true, start, end);
      start = end;
    }
    return covered;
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
