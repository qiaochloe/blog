import { Metadata } from "next";
import QuestionList from "../QuestionList";
import { ReviewDb } from "../ReviewDb";
import { Session } from "../Session";

export const metadata: Metadata = { title: "All questions" };

// Every question up to today, answered or not.
export default async function Page() {
  const session = await Session.current();
  if (!session) return null;
  const today = await Session.today();
  const questions = await ReviewDb.questions(session.pin, today);
  return <QuestionList questions={questions} today={today} />;
}
