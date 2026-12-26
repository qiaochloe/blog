import { Metadata } from "next";
import PinForm from "./PinForm";
import { ReadDb } from "./reading/ReadDb";
import { Session } from "./Session";
import Sidebar from "./Sidebar";
import TimeZone from "./TimeZone";

export const metadata: Metadata = {
  title: { default: "Today", template: "%s | Chloe Qiao" },
  robots: { index: false, follow: false },
};

// The frame around every daily page. Asks for a pin if no one is signed in.
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await Session.current();
  if (session) {
    return (
      // The sidebar is placed against this box.
      <div className="daily relative">
        <TimeZone />
        <Sidebar novels={await ReadDb.novels(session.pin)} />
        {children}
      </div>
    );
  }
  return (
    <section className="content px-2">
      <TimeZone />
      <h1>Today</h1>
      <PinForm />
    </section>
  );
}
