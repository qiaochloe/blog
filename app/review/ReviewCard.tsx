import Link from "next/link";
import { Card, ReviewStore } from "./ReviewStore";

// One tag color per note.
const tones = [
  "bg-sap-green-100 text-sap-green-800",
  "bg-maximum-blue-100 text-maximum-blue-800",
  "bg-tuscan-sun-100 text-tuscan-sun-800",
  "bg-new-york-pink-100 text-new-york-pink-800",
  "bg-kobicha-100 text-kobicha-800",
];

// Parts shared by today's card and past cards.
export default class ReviewCard {
  static tone(notes: string[], note: string): string {
    return tones[notes.indexOf(note) % tones.length];
  }

  // A topic in title case, keeping short words lowercase.
  static title(topic: string): string {
    const small = new Set([
      "a",
      "an",
      "and",
      "as",
      "at",
      "by",
      "for",
      "in",
      "of",
      "on",
      "or",
      "the",
      "to",
      "vs",
    ]);
    return topic
      .split(" ")
      .map((w, i) =>
        i > 0 && small.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1),
      )
      .join(" ");
  }

  // Note tag and topic, with the date on the right. Today's card leaves out
  // the date.
  static Meta({
    card,
    date,
    tone,
  }: {
    card: Card;
    date?: string;
    tone: string;
  }) {
    return (
      <div className="flex items-center gap-1.5 text-xs">
        <Link
          href={`/${card.note}`}
          className={`shrink-0 rounded-md px-2 py-0.5 hover:opacity-80 ${tone}`}
          onClick={(e) => e.stopPropagation()}
        >
          {card.note}
        </Link>
        <span className="truncate text-neutral-600">
          {ReviewCard.title(card.topic)}
        </span>
        {date && (
          <span className="ml-auto shrink-0 pl-2 text-neutral-500">
            {ReviewStore.short(date, ReviewStore.today())}
          </span>
        )}
      </div>
    );
  }

  // The response, the answer and its key points.
  static Body({ card, response }: { card: Card; response?: string }) {
    return (
      <div className="space-y-3 rounded-md bg-neutral-100 px-4 py-3 text-sm">
        <div>
          <p className="font-semibold text-neutral-600">Response</p>
          <p className="mt-1 whitespace-pre-wrap">
            {response || "No answer saved"}
          </p>
        </div>
        <div>
          <p className="font-semibold text-neutral-600">Answer</p>
          <p className="mt-1">{card.answer}</p>
        </div>
        <div>
          <p className="font-semibold text-neutral-600">Key points</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {card.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
}
