export type Card = {
  id: string;
  // The day this is the daily question, or null for an extra.
  date: string | null;
  kind: string;
  note: string | null;
  topic: string;
  question: string;
  answer: string | null;
  points: string[];
  link: string | null;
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

export class ReviewStore {
  log: Entry[];
  cards: Card[];

  // Everything comes from the server.
  constructor(cards: Card[], log: Entry[]) {
    this.cards = cards;
    this.log = log;
  }

  // The tag shown on a card. Note cards show their note, others their kind.
  static tag(card: Card): string {
    return card.note ?? card.kind;
  }

  static format(d: Date): string {
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${month}-${day}`;
  }

  static isDate(text: unknown): text is string {
    return typeof text === "string" && /^\d{4}-\d{2}-\d{2}$/.test(text);
  }

  // The cookie that holds the browser's time zone.
  static readonly zoneCookie = "review-zone";

  // The date now, in a time zone or in the local one.
  static today(zone?: string): string {
    const now = new Date();
    try {
      // Swedish dates are written as 2026-12-25.
      return now.toLocaleDateString("sv-SE", { timeZone: zone });
    } catch {
      return ReviewStore.format(now);
    }
  }

  static daysBetween(from: string, to: string): number {
    const ms = Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`);
    return Math.round(ms / 86400000);
  }

  static addDays(date: string, n: number): string {
    const [y, m, d] = date.split("-").map(Number);
    return ReviewStore.format(new Date(y, m - 1, d + n));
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

  // A date as "Friday, December 25".
  static long(date: string): string {
    const [y, m, d] = date.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }

  // Responses given on a date, with their cards.
  on(date: string): { entry: Entry; card: Card }[] {
    return this.history().filter(({ entry }) => entry.date === date);
  }

  // Number of distinct cards answered.
  seen(): number {
    return new Set(this.log.map((e) => e.cardId)).size;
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

  // Tags that have a card, in order.
  notes(): string[] {
    return Array.from(new Set(this.cards.map(ReviewStore.tag))).sort();
  }

  // Topics of answered cards, optionally within one note.
  topics(note: string): string[] {
    const answered = new Set(this.log.map((e) => e.cardId));
    const topics = this.cards
      .filter((c) => answered.has(c.id) && (!note || ReviewStore.tag(c) === note))
      .map((c) => c.topic);
    return Array.from(new Set(topics)).sort();
  }

  // Past responses matching a filter. Empty fields match everything.
  filter(f: Filter): { entry: Entry; card: Card }[] {
    const query = f.query.trim().toLowerCase();
    return this.history().filter(({ entry, card }) => {
      if (f.note && ReviewStore.tag(card) !== f.note) return false;
      if (f.topic && card.topic !== f.topic) return false;
      if (f.date && entry.date !== f.date) return false;
      if (!query) return true;
      return [card.question, card.answer ?? "", entry.answer ?? ""].some((s) =>
        s.toLowerCase().includes(query),
      );
    });
  }
}
