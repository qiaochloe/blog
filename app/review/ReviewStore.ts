export type Card = {
  id: string;
  topic: string;
  note: string;
  question: string;
  answer: string;
  points: string[];
};

export type Entry = {
  cardId: string;
  date: string;
  answer?: string;
};

export type Filter = {
  note: string;
  topic: string;
  date: string | null;
  query: string;
};

export type Day = { date: string | null; done: boolean };

export class ReviewStore {
  static readonly key = "review-log-v1";
  log: Entry[] = [];

  cards: Card[];

  constructor(cards: Card[]) {
    this.cards = cards;
  }

  static format(d: Date): string {
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${month}-${day}`;
  }

  static today(): string {
    return ReviewStore.format(new Date());
  }

  static daysBetween(from: string, to: string): number {
    const ms = Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`);
    return Math.round(ms / 86400000);
  }

  static addDays(date: string, n: number): string {
    const [y, m, d] = date.split("-").map(Number);
    return ReviewStore.format(new Date(y, m - 1, d + n));
  }

  load() {
    try {
      const raw = localStorage.getItem(ReviewStore.key);
      this.log = raw ? JSON.parse(raw) : [];
    } catch {
      this.log = [];
    }
  }

  save() {
    try {
      localStorage.setItem(ReviewStore.key, JSON.stringify(this.log));
    } catch {}
  }

  record(cardId: string, date: string, answer: string) {
    const entry = { cardId, date, answer };
    const i = this.log.findIndex((e) => e.cardId === cardId && e.date === date);
    if (i >= 0) this.log[i] = entry;
    else this.log.push(entry);
    this.save();
  }

  // The last response given on a date, with its card.
  lastOn(date: string): { entry: Entry; card: Card } | null {
    const entry = this.log.findLast((e) => e.date === date);
    const card = entry && this.cards.find((c) => c.id === entry.cardId);
    return entry && card ? { entry, card } : null;
  }

  static readonly months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  // A date as "Dec 20", with the year only when it is not this year.
  static short(date: string, today: string): string {
    const [y, m, d] = date.split("-").map(Number);
    const text = `${ReviewStore.months[m - 1]} ${d}`;
    return date.slice(0, 4) === today.slice(0, 4) ? text : `${text}, ${y}`;
  }

  // Responses given on a date, with their cards.
  on(date: string): { entry: Entry; card: Card }[] {
    return this.history().filter(({ entry }) => entry.date === date);
  }

  // Consecutive days with a response, counting back from today or yesterday.
  streak(today: string): number {
    const dates = new Set(this.log.map((e) => e.date));
    let day = dates.has(today) ? today : ReviewStore.addDays(today, -1);
    let count = 0;
    while (dates.has(day)) {
      count++;
      day = ReviewStore.addDays(day, -1);
    }
    return count;
  }

  // Number of distinct cards answered.
  seen(): number {
    return new Set(this.log.map((e) => e.cardId)).size;
  }

  // Years with a response, newest first, always including the current one.
  years(today: string): number[] {
    const all = this.log.map((e) => parseInt(e.date.slice(0, 4), 10));
    all.push(parseInt(today.slice(0, 4), 10));
    return Array.from(new Set(all)).sort((a, b) => b - a);
  }

  // Number of days in a year with at least one response.
  daysActive(year: number): number {
    const dates = this.log
      .map((e) => e.date)
      .filter((d) => d.startsWith(`${year}-`));
    return new Set(dates).size;
  }

  // A year as columns of weeks, Sunday to Saturday. Days outside the year
  // have no date. A day with several responses shows the last one.
  // Each column also gets a month label when a new month starts in it.
  calendar(year: number): { columns: Day[][]; labels: (string | null)[] } {
    const done = new Set(this.log.map((e) => e.date));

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
          column.push({ date: null, done: false });
          continue;
        }
        const date = day.toISOString().slice(0, 10);
        column.push({ date, done: done.has(date) });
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

  // Past responses with their cards, newest first.
  history(): { entry: Entry; card: Card }[] {
    const rows: { entry: Entry; card: Card }[] = [];
    for (const entry of this.log) {
      const card = this.cards.find((c) => c.id === entry.cardId);
      if (card) rows.unshift({ entry, card });
    }
    return rows;
  }

  // Notes that have a card, in order.
  notes(): string[] {
    return Array.from(new Set(this.cards.map((c) => c.note))).sort();
  }

  // Topics of answered cards, optionally within one note.
  topics(note: string): string[] {
    const answered = new Set(this.log.map((e) => e.cardId));
    const topics = this.cards
      .filter((c) => answered.has(c.id) && (!note || c.note === note))
      .map((c) => c.topic);
    return Array.from(new Set(topics)).sort();
  }

  // Past responses matching a filter. Empty fields match everything.
  filter(f: Filter): { entry: Entry; card: Card }[] {
    const query = f.query.trim().toLowerCase();
    return this.history().filter(({ entry, card }) => {
      if (f.note && card.note !== f.note) return false;
      if (f.topic && card.topic !== f.topic) return false;
      if (f.date && entry.date !== f.date) return false;
      if (!query) return true;
      return [card.question, card.answer, entry.answer ?? ""].some((s) =>
        s.toLowerCase().includes(query),
      );
    });
  }

  // The next card is never one already seen. It comes from the topic that
  // was practiced least recently, or null if every card has been seen.
  next(): Card | null {
    const seen = new Set(this.log.map((e) => e.cardId));
    const unseen = this.cards.filter((c) => !seen.has(c.id));
    if (unseen.length === 0) return null;

    const topicOf = new Map(this.cards.map((c) => [c.id, c.topic]));
    const lastDate = new Map<string, string>();
    for (const e of this.log) {
      const topic = topicOf.get(e.cardId);
      if (topic) lastDate.set(topic, e.date);
    }

    const date = (c: Card) => lastDate.get(c.topic) ?? "";
    return unseen.reduce((best, c) => (date(c) < date(best) ? c : best));
  }
}
