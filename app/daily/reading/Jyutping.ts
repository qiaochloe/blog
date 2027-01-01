import { getJyutpingList } from "to-jyutping";

// Cantonese pronunciation of Chinese text, for the server only since its word
// list is large. The words around a character decide its reading.
export class Jyutping {
  static of(text: string): string {
    return getJyutpingList(text)
      .flatMap(([, syllable]) => syllable ?? [])
      .join(" ");
  }

  static all(texts: string[]): Record<string, string> {
    return Object.fromEntries(texts.map((t) => [t, Jyutping.of(t)]));
  }
}
