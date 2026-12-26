type Leaf = [x: number, y: number, turn: number];

const branches: Record<string, { color: string; leaves: Leaf[] }> = {
  words: {
    color: "text-sap-green-400",
    leaves: [
      [22, 50, -20],
      [15, 41, 25],
      [25, 37, -60],
      [34, 43, 40],
      [30, 54, 10],
      [38, 34, -35],
      [19, 30, 60],
      [30, 26, -10],
    ],
  },
  chapter: {
    color: "text-tuscan-sun-300",
    leaves: [
      [60, 12, 80],
      [50, 17, 30],
      [70, 17, -30],
      [45, 27, -15],
      [75, 27, 20],
      [60, 25, -70],
      [53, 34, 40],
      [67, 35, -45],
    ],
  },
  question: {
    color: "text-slate-blue-300",
    leaves: [
      [98, 50, 20],
      [105, 41, -25],
      [95, 37, 60],
      [86, 43, -40],
      [90, 54, -10],
      [83, 33, 35],
      [101, 30, -60],
      [91, 26, 10],
    ],
  },
};

// A tree with one branch for each daily thing. A branch has leaves once its
// thing is done. Leaves only fade in when that changes, not on load.
export default function Tree({ full }: { full: Record<string, boolean> }) {
  const names = Object.keys(branches);
  const count = names.filter((name) => full[name]).length;
  return (
    <svg
      viewBox="0 0 120 100"
      role="img"
      aria-label={`A tree with leaves on ${count} of ${names.length} branches`}
      className="h-20 w-24 shrink-0 lg:h-24 lg:w-28"
    >
      <g
        className="text-kobicha-600"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        <path strokeWidth="5" d="M60 96 C61 84 59 74 60 62" />
        <path strokeWidth="3" d="M60 66 C60 50 61 36 60 20" />
        <path strokeWidth="3" d="M60 72 C50 62 36 58 25 42" />
        <path strokeWidth="3" d="M60 68 C70 60 84 57 95 42" />
        <path strokeWidth="2" d="M41 57 C38 48 35 42 34 32" />
        <path strokeWidth="2" d="M79 56 C82 48 85 42 87 32" />
        <path strokeWidth="2" d="M60 44 C54 38 51 32 49 25" />
        <path strokeWidth="2" d="M60 40 C66 35 69 30 71 24" />
      </g>
      {names.map((name) => (
        <g
          key={name}
          fill="currentColor"
          className={`transition-opacity duration-700 motion-reduce:transition-none ${branches[name].color} ${full[name] ? "opacity-100" : "opacity-0"}`}
        >
          {branches[name].leaves.map(([x, y, turn]) => (
            <ellipse
              key={`${x} ${y}`}
              cx={x}
              cy={y}
              rx="7.5"
              ry="4.5"
              transform={`rotate(${turn} ${x} ${y})`}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
