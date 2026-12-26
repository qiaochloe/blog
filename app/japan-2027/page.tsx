import type { Metadata } from "next";
import Itinerary from "./Itinerary";
import { after, before, bookings, credits, days, hotels } from "./data";

export const metadata: Metadata = {
  title: "Japan Winter 2026",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Itinerary.Page days={days} hotels={hotels} bookings={bookings} before={before} after={after} credits={credits} />;
}
