import { NextRequest } from "next/server";
import { Jyutping } from "app/daily/reading/Jyutping";
import { ReadDb } from "app/daily/reading/ReadDb";
import { ReadRoute } from "app/daily/reading/ReadRoute";

// Dictionary entries and Cantonese for a phrase the reader selected.
export async function GET(request: NextRequest) {
  return ReadRoute.run(async () => {
    const text = request.nextUrl.searchParams.get("text") ?? "";
    const { [text]: entries } = await ReadDb.lookup([text]);
    return { entries, jyutping: Jyutping.of(text) };
  });
}
