import { ReadDb } from "./reading/ReadDb";
import { ReviewDb } from "./ReviewDb";
import type { Today } from "./ReviewUser";
import { WordDb } from "./WordDb";

// What is done and what is left on a date, and every active day.
export class TodayDb {
  static async get(pin: string, date: string): Promise<Today> {
    const [{ cards, waiting }, history, reading, readDates, question, answerDates] =
      await Promise.all([
        WordDb.due(pin, date),
        WordDb.history(pin),
        ReadDb.next(pin),
        ReadDb.dates(pin),
        ReviewDb.daily(pin, date),
        ReviewDb.dates(pin),
      ]);
    // Having no words to review counts, but only on a day with something else done.
    const freeDates = Array.from(new Set([...answerDates, ...readDates])).filter(
      (day) => WordDb.free(history, day),
    );
    return {
      words: {
        cards,
        waiting,
        done: cards.length === 0 && history.reviewed.includes(date),
      },
      reading: { ...reading, done: readDates.includes(date) },
      question,
      dates: [
        ...answerDates,
        ...readDates,
        ...history.reviewed,
        ...freeDates,
      ],
    };
  }
}
