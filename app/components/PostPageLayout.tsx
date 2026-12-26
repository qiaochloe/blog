"use client";

import { usePathname } from "next/navigation";
import { BackToTopButton } from "app/components/BackToTopButton";
import { PagePath } from "app/utils/page-path";

const TOC_PORTAL_ID = "toc-portal";
const SIDENOTES_PORTAL_ID = "sidenotes-portal";

export function PostPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (!PagePath.hasMargins(pathname)) {
    return <>{children}</>;
  }

  return (
    <>
      {!PagePath.isDaily(pathname) && <BackToTopButton />}
      <div className="post-layout-grid grid grid-cols-1 lg:grid-cols-[1fr_36rem_1fr] gap-x-16 gap-y-8 items-stretch">
        <div id={TOC_PORTAL_ID} className="hidden lg:block min-w-0" />
        <div className="min-w-0 w-full max-w-xl mx-auto">{children}</div>
        <div
          id={SIDENOTES_PORTAL_ID}
          className="hidden lg:block min-w-0 relative lg:-ml-10"
        />
      </div>
    </>
  );
}
