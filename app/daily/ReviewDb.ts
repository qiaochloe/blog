import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { and, desc, eq, isNotNull, isNull, lte, or, sql } from "drizzle-orm";
import { answers, cards, users } from "db/schema";
import type { Question } from "./ReviewStore";

// Server side queries for questions.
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

  // Days with an answer from this person. daily is whether it was to that day's
  // question.
  static async answered(pin: string): Promise<{ date: string; daily: boolean }[]> {
    return ReviewDb.db()
      .select({
        date: answers.date,
        daily: sql<boolean>`${cards.date} is not distinct from ${answers.date}`,
      })
      .from(answers)
      .innerJoin(cards, eq(cards.id, answers.cardId))
      .where(eq(answers.pin, pin));
  }

  // Every day that has a daily question.
  static async dailies(): Promise<string[]> {
    const rows = await ReviewDb.db()
      .select({ date: cards.date })
      .from(cards)
      .where(isNotNull(cards.date));
    return rows.flatMap((r) => r.date ?? []);
  }

  // Cards with this person's answers. Cards are selected without their
  // position, which the client does not use.
  private static select(pin: string) {
    return ReviewDb.db()
      .select({
        id: cards.id,
        date: cards.date,
        kind: cards.kind,
        note: cards.note,
        topic: cards.topic,
        question: cards.question,
        answer: cards.answer,
        points: cards.points,
        link: cards.link,
        answered: answers.date,
        response: answers.answer,
      })
      .from(cards)
      .leftJoin(
        answers,
        and(eq(answers.cardId, cards.id), eq(answers.pin, pin)),
      );
  }

  // The question everyone gets on a date, or null.
  static async daily(pin: string, date: string): Promise<Question | null> {
    const rows = await ReviewDb.select(pin).where(eq(cards.date, date));
    return rows[0] ?? null;
  }

  // Every question up to a date. That day's question is first, then the newest.
  static async questions(pin: string, date: string): Promise<Question[]> {
    return ReviewDb.select(pin)
      .where(or(isNull(cards.date), lte(cards.date, date)))
      .orderBy(
        sql`${cards.date} is not distinct from ${date}::date desc`,
        desc(cards.position),
      );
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
