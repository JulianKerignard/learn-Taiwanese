/** Numbered rules, read before a clock starts. */
export default function Rules({ rules }: { rules: string[] }) {
  return (
    <ol className="flex flex-col gap-3">
      {rules.map((rule, i) => (
        <li key={rule} className="flex gap-4">
          <span className="w-3 shrink-0 font-bold text-spot tabular-nums">{i + 1}</span>
          {rule}
        </li>
      ))}
    </ol>
  );
}
