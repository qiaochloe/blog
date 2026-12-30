import { sql } from "drizzle-orm";
import { characters } from "db/schema";
import { ReviewDb } from "./ReviewDb";
import type { Origins } from "./reading/ReadClient";

// Server side lookup of how characters are built.
export class CharacterDb {
  // Every character in the texts that is in the table.
  static async find(texts: string[]): Promise<Origins> {
    const wanted = Array.from(new Set(texts.flatMap((t) => Array.from(t))));
    if (wanted.length === 0) return {};
    const rows = await ReviewDb.db()
      .select()
      .from(characters)
      .where(sql`${characters.character} = any(${sql.param(wanted)})`);
    return Object.fromEntries(
      rows.map(({ history, note, ...row }) => [
        row.character,
        { ...row, note: (note ?? CharacterDb.brief(history)) || null },
      ]),
    );
  }

  // Two sentences of a history, for a character with no note yet.
  private static brief(history: string | null): string {
    return history?.split(/(?<=\.) /).slice(0, 2).join(" ") ?? "";
  }
}
