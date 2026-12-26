"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections } from "./sections";

type Item = { href: string; text: string; lang?: string };

// An outline of the daily pages in the left margin, where posts have their table
// of contents. Each section is a heading over the pages in it. Small screens
// have DailyNav instead.
export default function Sidebar({
  novels,
}: {
  novels: { id: number; title: string }[];
}) {
  const groups: { label: string; lang: string; items: Item[] }[] = [
    {
      ...sections.notes,
      items: [{ href: "/daily/questions", text: "Past questions" }],
    },
    {
      ...sections.reading,
      items: [
        ...novels.map(({ id, title }) => ({
          href: `/daily/reading/${id}`,
          text: title,
          lang: "zh-Hans",
        })),
        { href: "/daily/reading", text: "All novels" },
      ],
    },
    {
      ...sections.words,
      items: [
        { href: "/daily/words/chapter", text: "By chapter" },
        { href: "/daily/words/progress", text: "By progress" },
      ],
    },
  ];

  return (
    <div className="absolute inset-y-0 right-full mr-16 hidden w-36 lg:block">
      <nav aria-label="Daily" className="sticky top-8 space-y-5 pt-1.5 text-sm">
        <SideLink href="/daily" text="Today" />
        {groups.map(({ label, lang, items }) => (
          <div key={label}>
            <p lang={lang} className="font-semibold">
              {label}
            </p>
            <ul className="mt-1.5 space-y-1.5">
              {items.map((item) => (
                <li key={item.href}>
                  <SideLink {...item} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}

function SideLink({ href, text, lang }: Item) {
  const pathname = usePathname();
  // A chapter counts as its novel.
  const open =
    pathname === href ||
    (/^\/daily\/reading\/\d+$/.test(href) && pathname.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      lang={lang}
      prefetch={false}
      aria-current={open ? "page" : undefined}
      className={
        open
          ? "text-neutral-900 underline underline-offset-4"
          : "text-neutral-600 hover:text-neutral-900"
      }
    >
      {text}
    </Link>
  );
}
