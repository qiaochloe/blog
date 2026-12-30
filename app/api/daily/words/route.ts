import { ReviewStore } from "app/daily/ReviewStore";
import { Session } from "app/daily/Session";
import { WordDb } from "app/daily/WordDb";
import { WordScheduler } from "app/daily/WordScheduler";

// The next new words, past the daily number.
export async function GET(request: Request) {
  const session = await Session.current();
  if (!session) return Response.json({ error: "Unknown pin" }, { status: 401 });
  const date = new URL(request.url).searchParams.get("date");
  if (!ReviewStore.isDate(date)) {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  return Response.json(await WordDb.more(session.pin, date));
}

// Saves how well the user knew a word.
export async function POST(request: Request) {
  const session = await Session.current();
  if (!session) return Response.json({ error: "Unknown pin" }, { status: 401 });
  const { id, date, rating } = await request.json().catch(() => ({}));
  if (
    !Number.isInteger(id) ||
    !ReviewStore.isDate(date) ||
    !WordScheduler.isRating(rating)
  ) {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  if (!(await WordDb.grade(session.pin, id, date, rating))) {
    return Response.json({ error: "Not due" }, { status: 409 });
  }
  return Response.json({ ok: true });
}

// Takes a word out of review on a date, or puts it back if the date is null.
export async function PATCH(request: Request) {
  const session = await Session.current();
  if (!session) return Response.json({ error: "Unknown pin" }, { status: 401 });
  const { id, removed } = await request.json().catch(() => ({}));
  if (
    !Number.isInteger(id) ||
    !(removed === null || ReviewStore.isDate(removed))
  ) {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  if (!(await WordDb.remove(session.pin, id, removed))) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  return Response.json({ ok: true });
}
