import { ReadDb } from "./reading/ReadDb";
import { ReviewDb } from "./ReviewDb";
import type { Today } from "./ReviewUser";
import { WordDb } from "./WordDb";

// What is done and what is left on a date, and every active day.
export class TodayDb {
  static async get(pin: string, date: string): Promise<Today> {
    const [cards, wordDates, reading, readDates, card, log] = await Promise.all(
      [
        WordDb.due(pin, date),
        WordDb.dates(pin),
        ReadDb.next(pin),
        ReadDb.dates(pin),
        ReviewDb.next(pin, date),
        ReviewDb.log(pin),
      ],
    );
    const answerDates = Array.from(new Set(log.map((e) => e.date)));
    return {
      words: {
        cards,
        done: cards.length === 0 && wordDates.includes(date),
      },
      reading: { ...reading, done: readDates.includes(date) },
      // An extra does not count while the daily question is still waiting.
      question: {
        card,
        done: answerDates.includes(date) && card?.date !== date,
      },
      dates: [...answerDates, ...wordDates, ...readDates],
    };
  }
}
