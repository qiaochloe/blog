import Link from "next/link";
import { Card, ReviewStore } from "./ReviewStore";

// One color per tag. Tags not listed get the fallback.
const tones: Record<string, string> = {
  "anth-0100": "bg-sap-green-100 text-sap-green-800",
  "biol-0210": "bg-maximum-blue-100 text-maximum-blue-800",
  "csci-1230": "bg-tuscan-sun-100 text-tuscan-sun-800",
  "csci-1270": "bg-slate-blue-100 text-slate-blue-800",
  "csci-1670": "bg-new-york-pink-100 text-new-york-pink-800",
  "csci-1675": "bg-sea-green-100 text-sea-green-800",
  leetcode: "bg-tangerine-100 text-tangerine-800",
  proof: "bg-kobicha-100 text-kobicha-800",
};
const fallback = "bg-blue-slate-100 text-blue-slate-800";

// Parts shared by a question and its row in the list.
export default class ReviewCard {
  static tone(card: Card): string {
    return tones[ReviewStore.tag(card)] ?? fallback;
  }

  // A topic slug in title case, keeping short words lowercase.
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
      .split(/[ -]/)
      .map((w, i) =>
        i > 0 && small.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1),
      )
      .join(" ");
  }

  // The course or kind of a card. A plain one has no link, so it can go inside
  // a button.
  static Tag({ card, plain = false }: { card: Card; plain?: boolean }) {
    const style = `shrink-0 rounded-md px-2 py-0.5 text-xs ${ReviewCard.tone(card)}`;
    // LeetCode and similar cards link out. Note cards link to their note.
    const href = card.link ?? (card.note ? `/${card.note}` : null);
    if (!href || plain)
      return <span className={style}>{ReviewStore.tag(card)}</span>;
    return (
      <Link href={href} className={`${style} hover:opacity-80`}>
        {ReviewStore.tag(card)}
      </Link>
    );
  }

  // Tag and topic, with anything else on the right.
  static Meta({ card, children }: { card: Card; children?: React.ReactNode }) {
    return (
      <div className="flex items-center gap-1.5 text-xs">
        <ReviewCard.Tag card={card} />
        <span className="truncate text-neutral-600">
          {ReviewCard.title(card.topic)}
        </span>
        {children && (
          <span className="ml-auto shrink-0 pl-2">{children}</span>
        )}
      </div>
    );
  }

  // The response, the answer and its key points.
  static Body({ card, response }: { card: Card; response?: string }) {
    return (
      <div className="space-y-3 rounded-md bg-[var(--fill,var(--color-neutral-100))] px-4 py-3 text-sm">
        <div>
          <p className="font-semibold text-neutral-600">Response</p>
          <p className="mt-1 whitespace-pre-wrap">
            {response || "No answer saved"}
          </p>
        </div>
        {card.answer && (
          <div>
            <p className="font-semibold text-neutral-600">Answer</p>
            <p className="mt-1 whitespace-pre-wrap">{card.answer}</p>
          </div>
        )}
        {card.points.length > 0 && (
          <div>
            <p className="font-semibold text-neutral-600">Key points</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {card.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }
}
