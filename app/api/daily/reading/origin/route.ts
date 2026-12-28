import { NextRequest } from "next/server";
import { CharacterDb } from "app/daily/CharacterDb";
import { Passage } from "app/daily/reading/Passage";
import { ReadRoute } from "app/daily/reading/ReadRoute";

// How the characters in a word are built.
export async function GET(request: NextRequest) {
  return ReadRoute.run(async () => {
    const text = request.nextUrl.searchParams.get("text") ?? "";
    const word = text.slice(0, Passage.maxPhrase);
    return { characters: (await CharacterDb.find([word]))[word] ?? [] };
  });
}
