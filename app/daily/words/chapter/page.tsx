import { Metadata } from "next";
import WordsPage from "../WordsPage";

export const metadata: Metadata = { title: "词汇 by chapter" };

export default function Page() {
  return <WordsPage by="chapter" />;
}
