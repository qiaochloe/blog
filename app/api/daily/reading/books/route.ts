import { ReadDb } from "app/daily/reading/ReadDb";
import { ReadRoute } from "app/daily/reading/ReadRoute";

// Adds a book from a link.
export async function POST(request: Request) {
  return ReadRoute.run(async (pin) => {
    const { url } = await request.json().catch(() => ({}));
    return { id: await ReadDb.add(pin, String(url ?? "")) };
  });
}
