import { NovelError } from "app/daily/reading/NovelSource";
import { ReadDb } from "app/daily/reading/ReadDb";
import { ReadRoute } from "app/daily/reading/ReadRoute";

// Saves highlighted words, and finishes the chapter or keeps the last word as the
// place in it.
export async function POST(request: Request) {
  return ReadRoute.run(async (pin) => {
    const body = await request.json().catch(() => ({}));
    const { book, number, date, words, finished } = body;
    if (
      !Number.isInteger(book) ||
      !Number.isInteger(number) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") ||
      !Array.isArray(words) ||
      typeof finished !== "boolean"
    ) {
      throw new NovelError("Bad request.");
    }
    const highlights = words
      .map((w) => ({
        word: String(w?.word ?? ""),
        sentence: String(w?.sentence ?? ""),
        paragraph: Number.isInteger(w?.paragraph) ? w.paragraph : undefined,
      }))
      .filter((w) => w.word && w.word.length <= 20);
    await ReadDb.submit(pin, book, number, date, highlights, finished);
    return { ok: true };
  });
}
