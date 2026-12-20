import PageMarkdown from "app/components/PageMarkdown";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Writings",
  description: "Writings from Chloe Qiao.",
};

export default function Page() {
  return <PageMarkdown name="writings" />;
}
