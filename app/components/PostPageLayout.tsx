"use client";

import { usePathname } from "next/navigation";
import { BackToTopButton } from "app/components/BackToTopButton";

const NARROW_PATHS = new Set(["writings", "now", "rss", "projects", "review"]);
const TOC_PORTAL_ID = "toc-portal";
const SIDENOTES_PORTAL_ID = "sidenotes-portal";

export function PostPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const segments = pathname.replace(/^\//, "").split("/").filter(Boolean);
  const isPostPage =
    segments.length === 1 && !NARROW_PATHS.has(segments[0]);

  if (!isPostPage) {
    return <>{children}</>;
  }

  return (
    <>
      <BackToTopButton />
      <div className="post-layout-grid grid grid-cols-1 lg:grid-cols-[1fr_36rem_1fr] gap-x-16 gap-y-8 items-stretch">
        <div
          id={TOC_PORTAL_ID}
          className="hidden lg:block min-w-0"
          aria-hidden
        />
        <div className="min-w-0 w-full max-w-xl mx-auto">{children}</div>
        <div
          id={SIDENOTES_PORTAL_ID}
          className="hidden lg:block min-w-0 relative lg:-ml-10"
        />
      </div>
    </>
  );
}
