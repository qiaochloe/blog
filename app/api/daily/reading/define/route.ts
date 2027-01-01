import { NextRequest } from "next/server";
import { Meanings } from "app/daily/reading/Meanings";
import { Jyutping } from "app/daily/reading/Jyutping";
import { ReadDb } from "app/daily/reading/ReadDb";
import { ReadRoute } from "app/daily/reading/ReadRoute";

// Meanings and Cantonese for a phrase the reader selected in a book.
export async function GET(request: NextRequest) {
  return ReadRoute.run(async (pin) => {
    const text = request.nextUrl.searchParams.get("text") ?? "";
    const bookId = Number(request.nextUrl.searchParams.get("book"));
    const [known, mine] = await Promise.all([
      ReadDb.lookup([text]),
      Number.isInteger(bookId) ? ReadDb.book(pin, bookId) : null,
    ]);
    const [entries] = await Meanings.add([
      { word: text, bookId: mine?.id ?? null, entries: known[text] },
    ]);
    return { entries, jyutping: Jyutping.of(text) };
  });
}
