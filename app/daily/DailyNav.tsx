"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections } from "./sections";

const links = [
  { href: "/daily", label: "Today", lang: "en" },
  ...Object.values(sections),
];

// Links between the sections, in the order of the panels on Today. Small screens
// show them as a row above each page's title, or under the date on Today. Chapters
// link to their book instead.
export default function DailyNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Daily" className="text-sm lg:hidden">
      <ul className="flex gap-4 whitespace-nowrap">
        {links.map(({ href, label, lang }) => {
          // A book counts as reading.
          const open =
            pathname === href ||
            (href !== "/daily" && pathname.startsWith(`${href}/`));
          return (
            <li key={href}>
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
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
