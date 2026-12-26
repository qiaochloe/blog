import { Definition } from "./ReadClient";

// Splits Chinese text into words the dictionary knows.
export class Segmenter {
  static readonly words = new Intl.Segmenter("zh", { granularity: "word" });
  static readonly longest = 8;

  // Every string that might be a dictionary entry.
  static candidates(paragraphs: string[]): string[] {
    const found = new Set<string>();
    for (const run of paragraphs.join("\n").match(/\p{Script=Han}+/gu) ?? []) {
      for (let i = 0; i < run.length; i++) {
        const end = Math.min(run.length, i + Segmenter.longest);
        for (let j = i + 1; j <= end; j++) found.add(run.slice(i, j));
      }
    }
    return Array.from(found);
  }

  // A paragraph as tokens. The built in splitter sometimes joins two words,
  // such as 我的, and sometimes breaks up an idiom, such as 生无可恋. So
  // unknown words are split and then neighbors that form an entry are joined.
  static tokens(
    paragraph: string,
    entries: Record<string, Definition[]>,
  ): string[] {
    const pieces = Array.from(Segmenter.words.segment(paragraph)).flatMap((s) =>
      Segmenter.split(s.segment, entries),
    );
    return Segmenter.join(pieces, entries);
  }

  // Takes the longest known word each time.
  private static split(
    text: string,
    entries: Record<string, Definition[]>,
  ): string[] {
    if (!/\p{Script=Han}/u.test(text)) return [text];
    const words: string[] = [];
    let i = 0;
    while (i < text.length) {
      let end = text.length;
      while (end > i + 1 && !entries[text.slice(i, end)]) end--;
      words.push(text.slice(i, end));
      i = end;
    }
    return words;
  }

  // Joins the longest run of pieces that is an entry.
  private static join(
    pieces: string[],
    entries: Record<string, Definition[]>,
  ): string[] {
    const words: string[] = [];
    let i = 0;
    while (i < pieces.length) {
      let end = Math.min(pieces.length, i + Segmenter.longest);
      while (end > i + 1 && !entries[pieces.slice(i, end).join("")]) end--;
      words.push(pieces.slice(i, end).join(""));
      i = end;
    }
    return words;
  }
}
