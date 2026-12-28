import { ReviewStore } from "./ReviewStore";

export type Day = { date: string | null; count: number };

// Days with an answer, a word review or reading. A date is given once for each of
// the three that counts that day.
export class ActiveDays {
  readonly counts = new Map<string, number>();

  constructor(dates: string[]) {
    for (const date of dates) {
      this.counts.set(date, (this.counts.get(date) ?? 0) + 1);
    }
  }

  // Years with activity, newest first, always including the current one.
  years(today: string): number[] {
    const all = [...Array.from(this.counts.keys()), today];
    const years = all.map((d) => parseInt(d.slice(0, 4), 10));
    return Array.from(new Set(years)).sort((a, b) => b - a);
  }

  // A year as columns of weeks, Sunday to Saturday. Days outside the year
  // have no date. Each column also gets a month label when a new month starts
  // in it.
  calendar(year: number): { columns: Day[][]; labels: (string | null)[] } {
    const dayMs = 86400000;
    const jan1 = Date.UTC(year, 0, 1);
    const start = jan1 - new Date(jan1).getUTCDay() * dayMs;
    const count = Math.ceil(
      (Date.UTC(year, 11, 31) - start + dayMs) / (7 * dayMs),
    );

    const columns: Day[][] = [];
    const labels: (string | null)[] = [];
    let prevMonth = -1;
    for (let w = 0; w < count; w++) {
      const column: Day[] = [];
      let label: string | null = null;
      for (let d = 0; d < 7; d++) {
        const day = new Date(start + (w * 7 + d) * dayMs);
        if (day.getUTCFullYear() !== year) {
          column.push({ date: null, count: 0 });
          continue;
        }
        const date = day.toISOString().slice(0, 10);
        column.push({ date, count: this.counts.get(date) ?? 0 });
        if (d === 0 && day.getUTCMonth() !== prevMonth) {
          prevMonth = day.getUTCMonth();
          label = ReviewStore.months[prevMonth];
        }
      }
      columns.push(column);
      labels.push(label);
    }
    return { columns, labels };
  }
}
