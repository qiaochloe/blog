import { asc, sql } from "drizzle-orm";
import { characters, dict } from "db/schema";
import { ReviewDb } from "./ReviewDb";
import type { Definition, Origins } from "./reading/ReadClient";

// Server side lookup of what characters mean and how they are built.
export class CharacterDb {
  // More meanings than this would hide the ratings in a review.
  static readonly maxMeanings = 8;
  private static readonly unhelpful =
    /^(surname|(old )?variant of|abbr\. for|(also|Taiwan) pr\.|\((also|Taiwan) pr\.|\((archaic|dialect|Tw|used)\b|Kangxi radical)/;

  // Every character in the texts that has an origin or a meaning. most is how many
  // meanings to keep for each reading.
  static async find(
    texts: string[],
    most = CharacterDb.maxMeanings,
  ): Promise<Origins> {
    const wanted = Array.from(new Set(texts.flatMap((t) => Array.from(t))));
    if (wanted.length === 0) return {};
    const [rows, entries] = await Promise.all([
      ReviewDb.db()
        .select()
        .from(characters)
        .where(sql`${characters.character} = any(${sql.param(wanted)})`),
      ReviewDb.db()
        .select()
        .from(dict)
        .where(sql`${dict.simplified} = any(${sql.param(wanted)})`)
        .orderBy(asc(dict.id)),
    ]);
    const origins: Origins = {};
    for (const { history, note, ...row } of rows) {
      origins[row.character] = {
        ...row,
        readings: [],
        note: (note ?? CharacterDb.brief(history)) || null,
      };
    }
    for (const { simplified, pinyin, definitions } of entries) {
      // A capital letter means a name.
      if (/^\p{Lu}/u.test(pinyin)) continue;
      const meanings = CharacterDb.meanings(definitions).slice(0, most);
      if (meanings.length === 0) continue;
      origins[simplified] ??= {
        character: simplified,
        pinyin: null,
        readings: [],
        parts: [],
        note: null,
      };
      origins[simplified].readings.push({ pinyin, definitions: meanings });
    }
    return origins;
  }

  // The definitions that help with a word the character is in, without old and
  // regional ones, notes on usage and pronunciation, and pinyin in brackets.
  private static meanings(definitions: Definition["definitions"]): string[] {
    return definitions
      .filter((d) => !CharacterDb.unhelpful.test(d))
      .map((d) =>
        d
          .replace(/^\(bound form\) /, "")
          .replace(/ \(CL:[^)]*\)/, "")
          .replace(/\[[^\]]*\]/g, ""),
      );
  }

  // Two sentences of a history, for a character with no note yet.
  private static brief(history: string | null): string {
    return history?.split(/(?<=\.) /).slice(0, 2).join(" ") ?? "";
  }
}
