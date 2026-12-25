"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Search, X } from "lucide-react";

const navItems = {
  "/": {
    name: "Home",
  },
  "/writings": {
    name: "Writings",
  },
  "/eibut": {
    name: "EIBUT",
  },
  "/now": {
    name: "Now",
  },
  "/rss": {
    name: "RSS",
  },
};

type SearchSnippet = {
  text: string;
  highlightStart: number;
  highlightEnd: number;
};

type SearchResult = {
  slug: string;
  title: string;
  summary?: string;
  snippets: SearchSnippet[];
};

function SnippetWithHighlight({
  text,
  highlightStart,
  highlightEnd,
}: SearchSnippet) {
  const before = text.slice(0, highlightStart);
  const match = text.slice(highlightStart, highlightEnd);
  const after = text.slice(highlightEnd);
  return (
    <div className="text-neutral-500 text-xs leading-relaxed mt-1 line-clamp-2">
      {before}
      <mark className="bg-tuscan-sun-200 rounded px-0.5">{match}</mark>
      {after}
    </div>
  );
}

function SearchResults({
  query,
  loading,
  results,
  activeIndex,
  onHover,
  onSelect,
}: {
  query: string;
  loading: boolean;
  results: SearchResult[];
  activeIndex: number;
  onHover: (index: number) => void;
  onSelect: () => void;
}) {
  if (query.trim().length < 2) {
    return (
      <p className="py-4 px-5 text-neutral-400 text-sm">Type to search…</p>
    );
  }
  if (loading) {
    return <p className="py-4 px-5 text-neutral-500 text-sm">Searching…</p>;
  }
  if (results.length === 0) {
    return (
      <p className="py-4 px-5 text-neutral-500 text-sm">
        No results for &quot;{query.trim()}&quot;
      </p>
    );
  }
  return (
    <ul>
      {results.map((r, i) => (
        <li
          key={r.slug}
          ref={(el) => {
            if (el && i === activeIndex) el.scrollIntoView({ block: "nearest" });
          }}
        >
          <Link
            href={`/${r.slug}`}
            className={`block py-3 px-5 outline-none ${
              i === activeIndex ? "bg-neutral-50" : ""
            }`}
            onMouseMove={() => onHover(i)}
            onClick={onSelect}
          >
            <span className="text-sm font-medium text-neutral-900 block">
              {r.title}
            </span>
            {r.snippets.slice(0, 2).map((snippet, i) => (
              <SnippetWithHighlight key={i} {...snippet} />
            ))}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const timeout = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((res) => res.json())
        .then((data: { results: SearchResult[] }) => {
          setResults(data.results ?? []);
          setActiveIndex(0);
        })
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((open) => !open);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [searchOpen]);

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      router.push(`/${results[activeIndex].slug}`);
      closeSearch();
    }
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
    setResults([]);
  };

  const searchModal =
    typeof document !== "undefined" &&
    searchOpen &&
    createPortal(
      <div
        className="fixed inset-0 z-50 bg-white/70"
        onClick={closeSearch}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
      >
        <div
          className="mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-lg bg-white rounded-lg border border-neutral-200 shadow-sm overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative flex items-center border-b border-neutral-200">
            <Search className="size-4 text-neutral-400 shrink-0 absolute left-5 pointer-events-none" />
            <input
              autoFocus
              type="search"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onInputKeyDown}
              className="w-full min-w-0 py-4 pl-12 pr-5 text-base bg-transparent text-neutral-600 placeholder:text-neutral-400 appearance-none"
              style={{ outline: "none", boxShadow: "none" }}
              aria-label="Search writings"
            />
          </div>
          <div className="max-h-[60vh] overflow-y-auto py-1">
            <SearchResults
              query={query}
              loading={loading}
              results={results}
              activeIndex={activeIndex}
              onHover={setActiveIndex}
              onSelect={closeSearch}
            />
          </div>
        </div>
      </div>,
      document.body,
    );

  return (
    <aside className="mb-8 tracking-tight px-2">
      <div className="lg:sticky lg:top-20">
        <nav
          className="flex flex-row items-start relative px-0 pb-0 scroll-pr-6 md:relative"
          id="nav"
        >
          <div className="flex flex-row flex-wrap items-center gap-x-0 gap-y-2 w-full">
            <div className="flex flex-row space-x-0 pr-2 sm:pr-4 min-w-0 shrink -ml-1.5 sm:-ml-2">
              {Object.entries(navItems).map(([path, { name }]) => {
                return (
                  <Link
                    key={path}
                    href={path}
                    className={`flex align-middle relative py-1 px-1.5 sm:px-2 transition-colors ${
                      path === pathname ? "underline" : "hover:underline"
                    }`}
                  >
                    {name}
                  </Link>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="ml-auto -mr-2 flex items-center shrink-0 py-1 px-2 text-neutral-500 hover:text-neutral-700 touch-manipulation"
              aria-label="Open search"
            >
              <Search className="size-5" />
            </button>
          </div>
        </nav>
      </div>
      {searchModal}
    </aside>
  );
}
