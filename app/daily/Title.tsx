import DailyNav from "./DailyNav";

// The name of a page. On small screens the sections go above it, since the page
// belongs to one of them.
export default function Title({
  text,
  lang,
  className = "",
}: {
  text: string;
  lang?: string;
  className?: string;
}) {
  return (
    <>
      <div className={`mb-6 lg:hidden ${className}`}>
        <DailyNav />
      </div>
      <h1 lang={lang} className={className}>
        {text}
      </h1>
    </>
  );
}
