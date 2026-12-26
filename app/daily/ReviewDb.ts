import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { and, asc, eq, inArray, isNull, lte, notExists, or, sql } from "drizzle-orm";
import { answers, cards, users } from "db/schema";
import { Card, Entry } from "./ReviewStore";

// Server side queries for the review page.
export class ReviewDb {
  private static client: ReturnType<typeof ReviewDb.create> | null = null;

  static create() {
    return drizzle(neon(process.env.DATABASE_URL!), { casing: "snake_case" });
  }

  // Created on first use so builds work without DATABASE_URL.
  static db() {
    if (!ReviewDb.client) ReviewDb.client = ReviewDb.create();
    return ReviewDb.client;
  }

  static async userFor(pin: string): Promise<string | null> {
    const rows = await ReviewDb.db()
      .select({ name: users.name })
      .from(users)
      .where(eq(users.pin, pin));
    return rows[0]?.name ?? null;
  }

  // A user's answers, oldest first.
  static async log(pin: string): Promise<Entry[]> {
    return ReviewDb.db()
      .select({ cardId: answers.cardId, date: answers.date, answer: answers.answer })
      .from(answers)
      .where(eq(answers.pin, pin))
      .orderBy(asc(answers.date), asc(answers.cardId));
  }

  // Cards are selected without their position, which the client does not use.
  static readonly fields = {
    id: cards.id,
    date: cards.date,
    kind: cards.kind,
    note: cards.note,
    topic: cards.topic,
    question: cards.question,
    answer: cards.answer,
    points: cards.points,
    link: cards.link,
  };

  static async cards(ids: string[]): Promise<Card[]> {
    if (ids.length === 0) return [];
    return ReviewDb.db()
      .select(ReviewDb.fields)
      .from(cards)
      .where(inArray(cards.id, ids));
  }

  // The next card this user has not answered, or null. The daily question for
  // the date comes first, then missed ones from the newest, then extras.
  static async next(pin: string, date: string): Promise<Card | null> {
    const db = ReviewDb.db();
    const rows = await db
      .select(ReviewDb.fields)
      .from(cards)
      .where(
        and(
          or(isNull(cards.date), lte(cards.date, date)),
          notExists(
            db
              .select()
              .from(answers)
              .where(and(eq(answers.pin, pin), eq(answers.cardId, cards.id))),
          ),
        ),
      )
      .orderBy(sql`${cards.date} desc nulls last`, asc(cards.position))
      .limit(1);
    return rows[0] ?? null;
  }

  // Saves an answer. A card is answered once, so a second answer is ignored.
  // Returns false for an unknown card.
  static async record(pin: string, cardId: string, date: string, answer: string) {
    const db = ReviewDb.db();
    const found = await db
      .select({ id: cards.id })
      .from(cards)
      .where(eq(cards.id, cardId));
    if (!found[0]) return false;
    await db
      .insert(answers)
      .values({ pin, cardId, date, answer })
      .onConflictDoNothing();
    return true;
  }
}
