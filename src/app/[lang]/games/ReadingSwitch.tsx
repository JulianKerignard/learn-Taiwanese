/** Shows or hides the reading of the words, for the length of a game. */
export default function ReadingSwitch({
  reading,
  checked,
  onChange,
}: {
  /** language.copy.readingPrimary */
  reading: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="tap-target flex w-fit cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4.5 accent-spot" />
      Afficher le {reading}
    </label>
  );
}
