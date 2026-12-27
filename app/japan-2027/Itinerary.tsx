import SmartLink from "app/components/SmartLink";
import type { Booking, City, Credit, Day, Hotel, Place } from "./data";

export default class Itinerary {
  // Full class strings so Tailwind can see them.
  static cities = {
    tokyo: {
      name: "Tokyo",
      emoji: "🗼",
      chip: "bg-new-york-pink-100 text-new-york-pink-800",
      tint: "bg-new-york-pink-100",
    },
    osaka: {
      name: "Osaka",
      emoji: "🐙",
      chip: "bg-tuscan-sun-100 text-tuscan-sun-800",
      tint: "bg-tuscan-sun-100",
    },
    kyoto: {
      name: "Kyoto",
      emoji: "⛩️",
      chip: "bg-sap-green-100 text-sap-green-800",
      tint: "bg-sap-green-100",
    },
  } satisfies Record<
    City,
    { name: string; emoji: string; chip: string; tint: string }
  >;

  static link =
    "font-medium text-tangerine-700 hover:underline decoration-tangerine-300 underline-offset-2 decoration-[0.1em]";

  static maps(query: string) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  static href(place: { name: string; q?: string; href?: string }, city: City) {
    return (
      place.href ??
      Itinerary.maps(place.q ?? `${place.name} ${Itinerary.cities[city].name}`)
    );
  }

  // Split the days into runs of the same city, one per hotel stay.
  static blocks(days: Day[]) {
    const blocks: Day[][] = [];
    for (const day of days) {
      const last = blocks[blocks.length - 1];
      if (last && last[0].city === day.city) last.push(day);
      else blocks.push([day]);
    }
    return blocks;
  }

  static Page({
    days,
    hotels,
    bookings,
    before,
    after,
    credits,
  }: {
    days: Day[];
    hotels: Hotel[];
    bookings: Booking[];
    before: Booking[];
    after: Booking[];
    credits: Credit[];
  }) {
    return (
      <div className="px-2 pb-8">
        <header>
          <p className="text-sm text-neutral-500">Dec 28 to Jan 14</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            Japan Trip 🇯🇵
          </h1>
          <Itinerary.Jump days={days} />
        </header>
        <Itinerary.List title="✈️ Before you go" items={before} />
        <Itinerary.Hotels hotels={hotels} />
        <Itinerary.List title="📌 Book ahead" items={bookings} />
        {Itinerary.blocks(days).map((block, i) => (
          <Itinerary.Block key={block[0].id} days={block} hotel={hotels[i]} />
        ))}
        <Itinerary.List title="🧾 On the way home" items={after} />
        <Itinerary.Credits credits={credits} />
      </div>
    );
  }

  static Jump({ days }: { days: Day[] }) {
    return (
      <nav className="mt-6 flex flex-wrap gap-1.5">
        {days.map((day) => (
          <a
            key={day.id}
            href={`#${day.id}`}
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium hover:underline ${Itinerary.cities[day.city].chip}`}
          >
            {day.emoji} {day.date}
          </a>
        ))}
      </nav>
    );
  }

  static Hotels({ hotels }: { hotels: Hotel[] }) {
    return (
      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight">🏨 Hotels</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {hotels.map((hotel) => {
            const city = Itinerary.cities[hotel.city];
            return (
              <div
                key={hotel.name}
                className={`rounded-xl p-3 text-sm ${city.tint}`}
              >
                <div className="text-xs font-medium text-neutral-600">
                  {city.emoji} {city.name} · {hotel.nights}
                </div>
                <SmartLink
                  href={Itinerary.maps(`${hotel.name} ${hotel.address}`)}
                  className={`mt-1 block ${Itinerary.link}`}
                >
                  {hotel.name}
                </SmartLink>
                <div className="text-neutral-700">{hotel.address}</div>
                <div className="text-neutral-700">🚉 {hotel.station}</div>
                <div className="text-neutral-700">
                  In {hotel.checkin} · Out {hotel.checkout}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // An item links to `href`, or to Google Maps when it has `q`. Otherwise it is plain text.
  static List({ title, items }: { title: string; items: Booking[] }) {
    return (
      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <ul className="mt-3 divide-y divide-neutral-200 text-sm">
          {items.map((b) => {
            const href = b.href ?? (b.q && Itinerary.maps(b.q));
            return (
              <li key={b.what} className="flex items-baseline gap-2 py-1.5">
                <span>{b.emoji}</span>
                <span className="min-w-0 flex-1">
                  {href ? (
                    <SmartLink href={href} className={Itinerary.link}>
                      {b.what}
                    </SmartLink>
                  ) : (
                    <span className="font-medium">{b.what}</span>
                  )}
                  {b.note && (
                    <span className="text-neutral-600"> · {b.note}</span>
                  )}
                </span>
                {b.when && (
                  <span className="shrink-0 text-xs text-neutral-500">
                    {b.when}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  static Block({ days, hotel }: { days: Day[]; hotel: Hotel }) {
    const city = Itinerary.cities[days[0].city];
    return (
      <section className="mt-12">
        <div className={`rounded-xl px-4 py-3 ${city.tint}`}>
          <h2 className="text-2xl font-semibold tracking-tight">
            {city.emoji} {city.name}
          </h2>
          <p className="text-sm text-neutral-700">
            {hotel.nights} · {hotel.name}
          </p>
        </div>
        <div className="divide-y divide-neutral-200">
          {days.map((day) => (
            <Itinerary.Day key={day.id} day={day} />
          ))}
        </div>
      </section>
    );
  }

  static Day({ day }: { day: Day }) {
    const city = Itinerary.cities[day.city];
    return (
      <article id={day.id} className="scroll-mt-4 py-6">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${city.chip}`}
        >
          {day.weekday} {day.date}
        </span>
        <h3 className="mt-2 text-xl font-semibold tracking-tight">
          {day.emoji} {day.title}
        </h3>
        <img
          src={`/japan-2027/${day.photo}.jpg`}
          alt={day.title}
          loading="lazy"
          className="mt-3 aspect-[3/2] w-full rounded-xl object-cover"
        />
        {day.note && (
          <p className="mt-3 rounded-lg bg-maximum-blue-100 px-3 py-2 text-sm text-maximum-blue-800">
            💡 {day.note}
          </p>
        )}
        <ul className="mt-3 space-y-0.5 text-sm text-neutral-600">
          {day.stay?.map((line) => (
            <li key={line}>🏨 {line}</li>
          ))}
          {day.go.map((step) =>
            typeof step === "string" ? (
              <li key={step}>🚇 {step}</li>
            ) : (
              <li key={step.name}>
                🚄 <Itinerary.Name place={step} city={day.city} />
                {step.note && (
                  <div className="pl-5 text-neutral-500">{step.note}</div>
                )}
              </li>
            ),
          )}
        </ul>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Itinerary.Places label="👀 Do" places={day.do} city={day.city} />
          <Itinerary.Places label="🍜 Eat" places={day.eat} city={day.city} />
        </div>
      </article>
    );
  }

  // A place's time, link, and badges on one line.
  static Name({ place, city }: { place: Place; city: City }) {
    return (
      <>
        {place.time && (
          <span className="mr-1.5 rounded bg-neutral-100 px-1.5 py-px text-xs font-medium tabular-nums text-neutral-700">
            {place.time}
          </span>
        )}
        {place.plain ? (
          <span className="font-medium">{place.name}</span>
        ) : (
          <SmartLink
            href={Itinerary.href(place, city)}
            className={Itinerary.link}
          >
            {place.name}
          </SmartLink>
        )}
        {place.star && (
          <span className="ml-1" title="Booked">
            ⭐
          </span>
        )}
        {place.book && (
          <span className="ml-1.5 rounded bg-slate-blue-100 px-1.5 py-px text-xs text-slate-blue-800">
            book
          </span>
        )}
      </>
    );
  }

  static Places({
    label,
    places,
    city,
  }: {
    label: string;
    places: Place[];
    city: City;
  }) {
    return (
      <div>
        <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          {label}
        </div>
        <ul className="mt-1.5 space-y-2 text-sm">
          {places.map((place) => (
            <li key={place.name}>
              <Itinerary.Name place={place} city={city} />
              {place.note && (
                <div className="text-neutral-500">{place.note}</div>
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  static Credits({ credits }: { credits: Credit[] }) {
    return (
      <footer className="mt-12 text-xs text-neutral-400">
        Photos from Wikimedia Commons.{" "}
        {credits.map((c, i) => (
          <span key={c.slug}>
            {i > 0 && " · "}
            <SmartLink href={c.page} className="hover:underline">
              {c.artist}
            </SmartLink>{" "}
            {c.license}
          </span>
        ))}
      </footer>
    );
  }
}
