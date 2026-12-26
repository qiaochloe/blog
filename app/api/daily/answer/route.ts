import { ReviewDb } from "app/daily/ReviewDb";
import { Session } from "app/daily/Session";

// Saves an answer to a daily or extra question.
export async function POST(request: Request) {
  const session = await Session.current();
  if (!session) return Response.json({ error: "Unknown pin" }, { status: 401 });
  const { cardId, date, answer } = await request.json().catch(() => ({}));
  const text = String(answer ?? "").trim();
  if (!cardId || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") || !text) {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  if (!(await ReviewDb.record(session.pin, String(cardId), date, text))) {
    return Response.json({ error: "Unknown card" }, { status: 404 });
  }
  return Response.json({ ok: true });
}
