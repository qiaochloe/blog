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

// A card with one person's response and the day they gave it. Both are null
// until it is answered.
export type Question = Card & {
  answered: string | null;
  response: string | null;
};

export type Status = "" | "todo" | "done";

export type Filter = {
  note: string;
  topic: string;
  status: Status;
  // The day a question was answered.
  date: string | null;
  query: string;
};

export class ReviewStore {
  // Everything comes from the server.
  constructor(readonly questions: Question[]) {}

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

  // Tags that have a question, in order.
  notes(): string[] {
    return Array.from(new Set(this.questions.map(ReviewStore.tag))).sort();
  }

  // Topics, optionally within one note.
  topics(note: string): string[] {
    const topics = this.questions
      .filter((q) => !note || ReviewStore.tag(q) === note)
      .map((q) => q.topic);
    return Array.from(new Set(topics)).sort();
  }

  // Questions matching a filter. Empty fields match everything.
  filter(f: Filter): Question[] {
    const query = f.query.trim().toLowerCase();
    return this.questions.filter((q) => {
      if (f.note && ReviewStore.tag(q) !== f.note) return false;
      if (f.topic && q.topic !== f.topic) return false;
      if (f.status && (f.status === "done") !== (q.answered !== null))
        return false;
      if (f.date && q.answered !== f.date) return false;
      if (!query) return true;
      // The answer is only searched once it can be seen.
      const texts = q.answered
        ? [q.question, q.answer ?? "", q.response ?? ""]
        : [q.question];
      return texts.some((s) => s.toLowerCase().includes(query));
    });
  }
}
