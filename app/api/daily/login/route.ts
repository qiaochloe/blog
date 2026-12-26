import { Session } from "app/daily/Session";

export async function POST(request: Request) {
  const { pin } = await request.json().catch(() => ({ pin: "" }));
  const name = await Session.login(String(pin ?? "").trim());
  if (!name) return Response.json({ error: "Unknown pin" }, { status: 401 });
  return Response.json({ name });
}

// Signs out.
export async function DELETE() {
  await Session.logout();
  return Response.json({ ok: true });
}
