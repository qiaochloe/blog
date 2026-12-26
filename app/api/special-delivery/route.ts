import { Answers } from "app/components/special-delivery/answers";

// Checks an answer, or looks up one hangman letter.
export async function POST(request: Request) {
  const { step, guess, letter } = await request.json().catch(() => ({}));
  if (typeof letter === "string") {
    return Response.json({ places: Answers.places(letter) });
  }
  if (typeof step !== "string" || typeof guess !== "string") {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  return Response.json({ reveal: Answers.check(step, guess) });
}
