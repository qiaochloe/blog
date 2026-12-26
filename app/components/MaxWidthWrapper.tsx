"use client";

import { usePathname } from "next/navigation";
import { PagePath } from "app/utils/page-path";

export function MaxWidthWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const maxWidthClass = PagePath.hasMargins(pathname)
    ? "max-w-7xl"
    : "max-w-[38rem]";

  return (
    <div className={`${maxWidthClass} w-full mt-8 mx-auto px-4 overflow-visible`}>
      {children}
    </div>
  );
}
