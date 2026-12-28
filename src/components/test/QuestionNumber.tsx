/** The number of a question on a corrected copy: the red pen rings those that went wrong. */
export default function QuestionNumber({ number, missed }: { number: number; missed: boolean }) {
  return (
    <span className="relative grid size-10 place-items-center tabular-nums">
      {number}
      {missed && (
        <svg
          viewBox="0 0 40 40"
          className="absolute inset-0 text-pen"
          // No two rings start at the same place.
          style={{ transform: `rotate(${((number * 37) % 60) - 30}deg)` }}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M26 5.500C15.500 2 5 8.500 4 19C3 30 12.500 36.500 22 35.500C31 34.500 37 27 35.500 17.500C34.500 9.500 26 3.500 14.500 6.500" />
        </svg>
      )}
    </span>
  );
}
