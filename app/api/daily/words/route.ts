import { ReviewStore } from "app/daily/ReviewStore";
import { Session } from "app/daily/Session";
import { WordDb } from "app/daily/WordDb";
import { WordScheduler } from "app/daily/WordScheduler";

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
