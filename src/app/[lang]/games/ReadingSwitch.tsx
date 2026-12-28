/** Shows or hides how the words are said, for the length of a game. */
export default function ReadingSwitch({
  label = "Afficher la lecture",
  checked,
  onChange,
}: {
  label?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="tap-target flex w-fit cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4.5 accent-spot" />
      {label}
    </label>
  );
}
