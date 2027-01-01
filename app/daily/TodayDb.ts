import { ReadDb } from "./reading/ReadDb";
import { ReviewDb } from "./ReviewDb";
import type { Today } from "./ReviewUser";
import { WordDb } from "./WordDb";

// What is done and what is left on a date, and how much was done each day.
export class TodayDb {
  static async get(pin: string, date: string): Promise<Today> {
    const [{ cards, waiting }, history, reading, read, question, answers, dailies] =
      await Promise.all([
        WordDb.due(pin, date),
        WordDb.history(pin),
        ReadDb.next(pin),
        ReadDb.dates(pin),
        ReviewDb.daily(pin, date),
        ReviewDb.answered(pin),
        ReviewDb.dailies(),
      ]);

    // The same rule as the tree on Today. Having nothing to do counts for words
    // and the question, but only on a day with something done.
    const active = new Set([
      ...answers.map((a) => a.date),
      ...read,
      ...history.reviewed,
    ]);
    const days: Today["days"] = {};
    for (const day of Array.from(active)) {
      const done = [
        WordDb.finished(history, day),
        read.includes(day),
        !dailies.includes(day) || answers.some((a) => a.daily && a.date === day),
      ];
      days[day] = done.filter(Boolean).length;
    }
    return {
      words: {
        cards,
        waiting,
        done: cards.length === 0 && history.reviewed.includes(date),
      },
      reading: { ...reading, done: read.includes(date) },
      question,
      active: active.has(date),
      days,
    };
  }
}
