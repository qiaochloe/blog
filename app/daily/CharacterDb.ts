import { sql } from "drizzle-orm";
import { characters } from "db/schema";
import { ReviewDb } from "./ReviewDb";
import type { Character } from "./reading/ReadClient";

// Server side lookup of how characters are built.
export class CharacterDb {
  // The characters in each word, in order. One that is not in the table is left
  // out.
  static async find(words: string[]): Promise<Record<string, Character[]>> {
    const wanted = Array.from(new Set(words.flatMap((w) => Array.from(w))));
    if (wanted.length === 0) return {};
    const rows = await ReviewDb.db()
      .select()
      .from(characters)
      .where(sql`${characters.character} = any(${sql.param(wanted)})`);
    const found = new Map(
      rows.map(({ history, note, ...row }) => [
        row.character,
        { ...row, note: (note ?? CharacterDb.brief(history)) || null },
      ]),
    );
    return Object.fromEntries(
      words.map((word) => [
        word,
        Array.from(new Set(Array.from(word))).flatMap((c) => found.get(c) ?? []),
      ]),
    );
  }

  // Two sentences of a history, for a character with no note yet.
  private static brief(history: string | null): string {
    return history?.split(/(?<=\.) /).slice(0, 2).join(" ") ?? "";
  }
}
