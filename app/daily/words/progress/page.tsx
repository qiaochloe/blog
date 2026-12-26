import { Metadata } from "next";
import WordsPage from "../WordsPage";

export const metadata: Metadata = { title: "词汇 by progress" };

export default function Page() {
  return <WordsPage by="progress" />;
}
