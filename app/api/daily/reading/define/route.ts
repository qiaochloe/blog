import { NextRequest } from "next/server";
import { ReadDb } from "app/daily/reading/ReadDb";
import { ReadRoute } from "app/daily/reading/ReadRoute";

// Dictionary entries for a phrase the reader selected.
export async function GET(request: NextRequest) {
  return ReadRoute.run(async () => {
    const text = request.nextUrl.searchParams.get("text") ?? "";
    return { entries: (await ReadDb.lookup([text]))[text] };
  });
}
