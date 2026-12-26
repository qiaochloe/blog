"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ReviewStore } from "./ReviewStore";

// Tells the server which time zone this browser is in, so it knows the local
// date. The page refreshes once if the zone is new.
export default function TimeZone() {
  const router = useRouter();

  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const pair = `${ReviewStore.zoneCookie}=${encodeURIComponent(zone)}`;
    if (document.cookie.split("; ").includes(pair)) return;
    document.cookie = `${pair}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }, []);

  return null;
}
