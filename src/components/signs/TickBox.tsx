import { Tick } from "@/components/RedPen";

/** The square mark of a choice that leaves the others open. Goes in a `relative` label, before its text. */
export default function TickBox({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center border-[1.5px] border-soft text-transparent peer-checked:border-spot peer-checked:bg-spot peer-checked:text-white">
        <Tick className="size-4" />
      </span>
    </>
  );
}
