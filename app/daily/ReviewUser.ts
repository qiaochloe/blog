import { Question, ReviewStore } from "./ReviewStore";
import type { Character, Definition, Preview } from "./reading/ReadClient";

// What is done and what is left today.
export type Today = {
  // waiting is whether there are new words past the daily number, and reviewed
  // whether any word was reviewed today.
  words: { cards: WordCard[]; waiting: boolean; reviewed: boolean };
  reading: {
    done: boolean;
    books: number;
    // The next chapter with its book's title, or null when every chapter is
    // read.
    next: (Preview & { title: string }) | null;
  };
  // The question for the day, or null if there is none.
  question: Question | null;
  // Whether there was an answer, a word review or reading today.
  active: boolean;
  // How many of the three were done, for every day with something done.
  days: Record<string, number>;
};

// A word to review. sentence is from the novel, and sentences are the ones to ask
// with, first for the review and then for each retry. gaps are the days until it
// comes back for each rating.
export type WordCard = {
  id: number;
  word: string;
  entries: Definition[];
  jyutping: string;
  sentence: string;
  sentences: string[];
  characters: Character[];
  gaps: number[];
};

// A word on the word list, with the chapter it was first highlighted in.
export type ListedWord = {
  id: number;
  word: string;
  entries: Definition[];
  jyutping: string;
  sentence: string;
  bookId: number;
  book: string;
  chapter: number;
  chapterTitle: string;
  due: string;
  // How well it is known, from 0 to 1, or null before the first review.
  progress: number | null;
};

// Requests from the daily pages. A cookie that scripts cannot read says who is
// asking.
export class ReviewUser {
  private static async send(
    method: "POST" | "PATCH",
    path: string,
    body: object,
  ) {
    return fetch(`/api/daily/${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
  }

  // Returns false if no one has this pin.
  static async login(pin: string): Promise<boolean> {
    const res = await ReviewUser.send("POST", "login", { pin });
    try {
      // Older versions kept the pin and name here.
      localStorage.removeItem("review-user-v2");
      localStorage.removeItem("review-user-v3");
    } catch {}
    return res !== null && res.ok;
  }

  static async logout() {
    await fetch("/api/daily/login", { method: "DELETE" }).catch(() => null);
  }

  static async answer(cardId: string, answer: string): Promise<boolean> {
    const date = ReviewStore.today();
    const res = await ReviewUser.send("POST", "answer", {
      cardId,
      date,
      answer,
    });
    return res !== null && res.ok;
  }

  // A word that is no longer due was already graded, so that counts as saved.
  static async grade(card: WordCard, rating: number): Promise<boolean> {
    const date = ReviewStore.today();
    const res = await ReviewUser.send("POST", "words", {
      id: card.id,
      date,
      rating,
    });
    return res !== null && (res.ok || res.status === 409);
  }

  // The next new words, or null if they could not be loaded.
  static async moreWords(): Promise<WordCard[] | null> {
    const date = ReviewStore.today();
    const res = await fetch(`/api/daily/words?date=${date}`).catch(() => null);
    return res?.ok ? res.json() : null;
  }

  // Takes a word out of review, or puts it back.
  static async remove(id: number, removed = true): Promise<boolean> {
    const res = await ReviewUser.send("PATCH", "words", {
      id,
      removed: removed ? ReviewStore.today() : null,
    });
    return res !== null && res.ok;
  }
}
