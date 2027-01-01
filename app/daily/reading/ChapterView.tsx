"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Volume2, VolumeX } from "lucide-react";
import Button from "app/components/Button";
import { ReviewStore } from "app/daily/ReviewStore";
import { sections } from "app/daily/sections";
import {
  Book,
  Chapter,
  Definition,
  Highlight,
  Origins,
  ReadClient,
} from "./ReadClient";
import Cantonese from "./Cantonese";
import Entries from "./Entries";
import Pleco from "./Pleco";
import { Draft, Passage } from "./Passage";
import { Brief } from "./Origins";
import { Speech } from "./Speech";

const plain = "text-sm text-neutral-600 hover:text-neutral-900 hover:underline";

type Focus = {
  text: string;
  sentence: string;
  entries: Definition[] | null;
  jyutping: string;
};

// One chapter. Clicking a word highlights it, says it and shows its meaning in
// the margin, or at the bottom on small screens. Words saved before keep their
// pinyin until they are known. added is how many words were first saved on the
// date, and today has the ones still in review.
export default function ChapterView({
  added,
  today,
  date,
  book,
  chapter,
}: {
  added: number;
  today: string[];
  date: string;
  book: Book;
  chapter: Chapter;
}) {
  const router = useRouter();
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [focus, setFocus] = useState<Focus | null>(null);
  const [saved, setSaved] = useState<number | null>(null);
  const [stopped, setStopped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [, startRefresh] = useTransition();
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(false);
  const [margin, setMargin] = useState<Element | null>(null);
  const article = useRef<HTMLDivElement>(null);
  const draft = useMemo(
    () => new Draft(book.id, chapter.number),
    [book.id, chapter.number],
  );

  // Highlights live in this browser, so they appear once the page is running.
  // A chapter that was stopped partway opens at that paragraph.
  useEffect(() => {
    setMargin(document.getElementById("sidenotes-portal"));
    setHighlights(draft.load());
    setMuted(Speech.muted());
    if (chapter.stoppedAt) {
      article.current?.children[chapter.stoppedAt]?.scrollIntoView();
    }
  }, []);

  // Words saved on an earlier day stop counting, even in an open page.
  useEffect(() => {
    const recount = () => {
      if (ReviewStore.today() !== date) router.refresh();
    };
    window.addEventListener("focus", recount);
    return () => window.removeEventListener("focus", recount);
  }, [date]);

  // Saved shows on the button for a moment, then it can save a new place.
  useEffect(() => {
    if (!stopped) return;
    const timer = setTimeout(() => setStopped(false), 2000);
    return () => clearTimeout(timer);
  }, [stopped]);

  const change = (next: Highlight[]) => {
    setHighlights(next);
    setSaved(null);
    setStopped(false);
    draft.save(next);
  };

  const now = useMemo(
    () =>
      Passage.marks(
        chapter.paragraphs,
        highlights.map((h) => h.word),
      ),
    [chapter, highlights],
  );
  const past = useMemo(
    () => Passage.marks(chapter.paragraphs, chapter.past),
    [chapter],
  );

  // The first place each term appears. Underlining every one would be noisy.
  const firsts = useMemo(() => {
    const left = new Set(chapter.terms);
    return chapter.paragraphs.map((p) => p.map((t) => left.delete(t)));
  }, [chapter]);

  const click = (paragraph: string, text: string, at: number) => {
    if (window.getSelection()?.toString()) return;
    const covers = (phrase: string) => {
      const start = paragraph.lastIndexOf(phrase, at);
      return start >= 0 && start + phrase.length > at;
    };
    const old = highlights.find(
      (h) =>
        h.word === text || (now.phrases.includes(h.word) && covers(h.word)),
    );
    if (old) {
      setFocus(null);
      return change(highlights.filter((h) => h !== old));
    }
    // A click inside a longer phrase saved before takes the whole phrase.
    const word =
      past.phrases.find((p) => p.length > text.length && covers(p)) ?? text;
    const sentence = Passage.sentence(paragraph, at);
    const highlight = {
      word,
      sentence: sentence.includes(word) ? sentence : paragraph,
    };
    change([...highlights, highlight]);
    look(highlight);
  };

  const look = async ({ word, sentence }: Highlight) => {
    const known = chapter.entries[word];
    if (!muted) Speech.say(word);
    setFocus({
      text: word,
      sentence,
      entries: known ?? null,
      jyutping: chapter.jyutping[word] ?? "",
    });
    if (known) return;
    const found = await ReadClient.define(book.id, word).catch(() => ({
      entries: [] as Definition[],
      jyutping: "",
    }));
    setFocus((f) => (f?.text === word ? { ...f, ...found } : f));
  };

  // Selecting text shows the phrase, which can then be highlighted.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const settle = () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim() ?? "";
      const node = selection?.anchorNode;
      const p = node?.parentElement?.closest("p");
      if (!p || !article.current?.contains(p)) return;
      if (!Passage.han.test(text) || text.length > Passage.maxPhrase) return;
      const paragraph = p.textContent ?? "";
      const at = paragraph.indexOf(text);
      if (at < 0) return;
      const sentence = Passage.sentence(paragraph, at);
      // A phrase that runs past one sentence keeps the whole paragraph.
      look({
        word: text,
        sentence: sentence.includes(text) ? sentence : paragraph,
      });
    };
    const onChange = () => {
      clearTimeout(timer);
      timer = setTimeout(settle, 300);
    };
    document.addEventListener("selectionchange", onChange);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", onChange);
    };
  }, [chapter, muted]);

  // The first paragraph on screen.
  const place = () => {
    const all = Array.from(article.current?.children ?? []);
    const at = all.findIndex((p) => p.getBoundingClientRect().bottom > 16);
    return at < 0 ? all.length - 1 : at;
  };

  // Saves the words, then finishes the chapter or keeps the place in it.
  const submit = async (stoppedAt: number | null) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const date = ReviewStore.today();
      const { number } = chapter;
      await ReadClient.submit(book.id, number, date, highlights, stoppedAt);
      draft.save([]);
      if (stoppedAt === null) setSaved(highlights.length);
      setStopped(stoppedAt !== null);
      setFocus(null);
      // The highlights clear once the new count is here, so it does not dip.
      startRefresh(() => {
        setHighlights([]);
        router.refresh();
      });
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };

  // Words new today, with highlights that were never saved before.
  const fresh =
    added + highlights.filter((h) => !chapter.saved.includes(h.word)).length;

  const panel = (
    <Panel
      fresh={fresh}
      reached={added >= ReadClient.wordGoal}
      stopped={stopped}
      busy={busy}
      onSave={() => submit(place())}
      muted={muted}
      onMute={() => {
        Speech.mute(!muted);
        setMuted(!muted);
      }}
      focus={focus}
      origins={chapter.origins}
      today={today}
      highlights={highlights}
      onLook={look}
      onAdd={() => {
        if (!focus) return;
        window.getSelection()?.removeAllRanges();
        change([...highlights, { word: focus.text, sentence: focus.sentence }]);
      }}
    />
  );

  const last = chapter.number >= book.total;
  // Links to it load the whole page once they are on screen, so it opens at once.
  const next = last
    ? { href: `/daily/reading/${book.id}`, text: "All chapters" }
    : { href: `/daily/reading/${book.id}/${chapter.number + 1}`, text: "Next chapter" };

  return (
    <section className="content px-2 pb-48 lg:pb-0">
      <div className="mb-1 text-sm">
        <Link
          lang="zh-Hans"
          href={`/daily/reading/${book.id}`}
          prefetch={false}
          className="text-neutral-600 hover:text-neutral-900 hover:underline"
        >
          {book.title}
        </Link>
      </div>
      <h1 lang="zh-Hans">{chapter.title}</h1>

      <div
        ref={article}
        lang="zh-Hans"
        className="mt-6 space-y-4 text-lg leading-loose"
      >
        {chapter.paragraphs.map((tokens, i) => {
          let start = 0;
          const paragraph = tokens.join("");
          return (
            <p key={i} className="scroll-mt-4">
              {Passage.tokens(tokens, now, past).map((t, j) => {
                const from = start;
                start += t.text.length;
                if (!t.word && !chapter.terms.includes(t.text)) return t.text;
                const pinyin = chapter.entries[t.text]?.[0].pinyin;
                return (
                  <span
                    key={j}
                    className={`group cursor-pointer ${firsts[i][j] ? "underline decoration-neutral-400 decoration-dotted underline-offset-4" : ""}`}
                  >
                    {t.pieces.map((p) => (
                      <span
                        key={p.at}
                        className={
                          p.mark === "now"
                            ? "bg-tuscan-sun-100"
                            : "group-hover:bg-neutral-100"
                        }
                        onClick={() => click(paragraph, t.text, from + p.at)}
                      >
                        {p.mark && pinyin ? (
                          <Pinyin
                            text={p.text}
                            pinyin={Passage.pinyin(t, p, pinyin)}
                          />
                        ) : (
                          p.text
                        )}
                      </span>
                    ))}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        {saved === null && (
          <button
            className={Button.style}
            disabled={busy}
            onClick={() => submit(null)}
          >
            {highlights.length === 0
              ? "Finish chapter"
              : `Submit ${highlights.length} ${highlights.length === 1 ? "word" : "words"}`}
          </button>
        )}
        {saved !== null && (
          <>
            {saved > 0 && (
              <span className="text-sm">
                Saved. Reviews start tomorrow.
              </span>
            )}
            <Link href={next.href} prefetch className={Button.style}>
              {next.text}
            </Link>
            <Link href="/daily" className={plain}>
              Back to Today
            </Link>
          </>
        )}
        {chapter.number > 1 && (
          <Link
            href={`/daily/reading/${book.id}/${chapter.number - 1}`}
            prefetch={false}
            className={plain}
          >
            Previous
          </Link>
        )}
        {saved === null && !last && (
          <Link href={next.href} prefetch className={plain}>
            Next
          </Link>
        )}
      </div>

      <p className="mt-8 text-xs text-neutral-500">
        Definitions from{" "}
        <a
          href="https://www.mdbg.net/chinese/dictionary?page=cc-cedict"
          target="_blank"
        >
          CC-CEDICT
        </a>
        {" "}and{" "}
        <a href="https://en.wiktionary.org" target="_blank">
          Wiktionary
        </a>
        , CC BY-SA 4.0. Story meanings are written by AI. Origins from{" "}
        <a href="https://www.dong-chinese.com/wiki" target="_blank">
          Dong Chinese
        </a>
        .
      </p>
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {margin &&
        createPortal(
          <div className="sticky top-8 -ml-2 max-h-[calc(100vh-4rem)] overflow-y-auto pl-2">
            {panel}
          </div>,
          margin,
        )}
      <div className="fixed inset-x-0 bottom-0 max-h-44 overflow-y-auto border-t border-neutral-300 bg-white px-4 py-3 lg:hidden">
        {panel}
      </div>
    </section>
  );
}

// A word with its pinyin above. The pinyin is drawn with CSS so that it stays
// out of selected text and the saved sentences.
function Pinyin({ text, pinyin }: { text: string; pinyin: string }) {
  return (
    <ruby>
      {text}
      <rt
        data-pinyin={pinyin}
        className="relative -top-1 select-none px-0.5 text-[0.6em] text-neutral-600 before:content-[attr(data-pinyin)]"
      />
    </ruby>
  );
}

// Save and mute buttons with how many words are new today, the meaning of the last word
// clicked, then the words saved today and the ones highlighted since.
function Panel({
  fresh,
  reached,
  stopped,
  busy,
  onSave,
  muted,
  onMute,
  focus,
  origins,
  today,
  highlights,
  onLook,
  onAdd,
}: {
  fresh: number;
  reached: boolean;
  stopped: boolean;
  busy: boolean;
  onSave: () => void;
  muted: boolean;
  onMute: () => void;
  focus: Focus | null;
  origins: Origins;
  today: string[];
  highlights: Highlight[];
  onLook: (highlight: Highlight) => void;
  onAdd: () => void;
}) {
  const words: Highlight[] = [
    ...today.map((word) => ({ word, sentence: "" })),
    ...highlights.filter((h) => !today.includes(h.word)),
  ];
  const added = words.some((w) => w.word === focus?.text);
  return (
    <div className="text-sm leading-snug">
      <div className="mb-3 flex items-center gap-3">
        <span className="min-w-12">
          <button className={Button.inline} disabled={busy} onClick={onSave}>
            {stopped ? "Saved" : "Save"}
          </button>
        </span>
        {fresh > 0 && (
          <span className="flex items-center gap-1 whitespace-nowrap text-neutral-600">
            {fresh} new {fresh === 1 ? "word" : "words"}
            {reached && (
              <Check
                role="img"
                aria-label="Reading done today"
                className={`size-4 ${sections.reading.text}`}
              />
            )}
          </span>
        )}
        <button
          className="ml-auto text-neutral-500 hover:text-neutral-900"
          aria-label={muted ? "Unmute" : "Mute"}
          onClick={onMute}
        >
          {muted ? (
            <VolumeX className="size-4" />
          ) : (
            <Volume2 className="size-4" />
          )}
        </button>
      </div>
      {focus && (
        <div className="mb-4">
          <p lang="zh-Hans" className="text-lg font-semibold">
            {focus.text}
            <button
              className="ml-2 align-middle text-neutral-500 hover:text-neutral-900"
              aria-label="Say it again"
              onClick={() => Speech.say(focus.text)}
            >
              <Volume2 className="size-4" />
            </button>
            {!added && (
              <button
                lang="en"
                className="float-right text-sm font-normal leading-7 underline"
                onClick={onAdd}
              >
                Highlight
              </button>
            )}
          </p>
          {focus.entries && (
            <div className="space-y-2">
              <Entries entries={focus.entries} />
              <Cantonese word={focus.text} jyutping={focus.jyutping} />
              <Brief
                characters={Passage.characters(
                  focus.text,
                  origins,
                  focus.entries,
                  focus.jyutping,
                )}
              />
            </div>
          )}
        </div>
      )}
      {words.length > 0 && (
        <p lang="zh-Hans" className="text-neutral-600">
          {words.map((w) => (
            <button
              key={w.word}
              className="mr-3 hover:text-neutral-900 hover:underline"
              onClick={() => onLook(w)}
            >
              {w.word}
            </button>
          ))}
        </p>
      )}
      {focus && <Pleco word={focus.text} />}
    </div>
  );
}
