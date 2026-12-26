// Where you are in something, as a thin bar. The first of ten shows a tenth. The
// label says it in words for screen readers.
export default function Progress({
  at,
  total,
  label,
  color,
}: {
  at: number;
  total: number;
  label: string;
  color: string;
}) {
  return (
    <div
      role="img"
      aria-label={`${label} ${at} of ${total}`}
      className="h-1 overflow-hidden rounded-full bg-neutral-200"
    >
      <div
        className={`h-full transition-[width] duration-300 motion-reduce:transition-none ${color}`}
        style={{ width: `${(100 * at) / total}%` }}
      />
    </div>
  );
}
