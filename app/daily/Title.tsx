import DailyNav from "./DailyNav";

// The name of a page. On small screens the sections go above it, since the page
// belongs to one of them.
export default function Title({ text, lang }: { text: string; lang?: string }) {
  return (
    <>
      <div className="mb-6 lg:hidden">
        <DailyNav />
      </div>
      <h1 lang={lang}>{text}</h1>
    </>
  );
}
