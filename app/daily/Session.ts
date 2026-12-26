import { cache } from "react";
import { cookies } from "next/headers";
import { ReviewDb } from "./ReviewDb";
import { ReviewStore } from "./ReviewStore";

// The person signed in on this browser. The pin is in a cookie that page
// scripts cannot read, so the server can render pages for them.
export class Session {
  static readonly cookie = "review-pin";
  static readonly year = 60 * 60 * 24 * 365;

  // Cached so the layout and the page share one lookup.
  static readonly current = cache(
    async (): Promise<{ pin: string; name: string } | null> => {
      const pin = (await cookies()).get(Session.cookie)?.value;
      if (!pin) return null;
      const name = await ReviewDb.userFor(pin);
      return name ? { pin, name } : null;
    },
  );

  // The date where the person is.
  static async today(): Promise<string> {
    const zone = (await cookies()).get(ReviewStore.zoneCookie)?.value;
    return ReviewStore.today(zone);
  }

  // Returns the person's name, or null if no one has this pin.
  static async login(pin: string): Promise<string | null> {
    const name = await ReviewDb.userFor(pin);
    if (!name) return null;
    (await cookies()).set(Session.cookie, pin, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: Session.year,
    });
    return name;
  }

  static async logout() {
    (await cookies()).delete(Session.cookie);
  }
}
