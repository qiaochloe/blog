import { Metadata } from "next";
import PageMarkdown from "app/components/PageMarkdown";

export const metadata: Metadata = {
  title: "The Daily",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <PageMarkdown name="review" />;
}
