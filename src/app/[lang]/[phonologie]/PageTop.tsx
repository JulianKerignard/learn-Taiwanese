import type { ComponentProps } from "react";
import Tabs from "@/components/Tabs";

/**
 * What a page of sounds opens on: its exercise, then its tabs. A wide screen
 * has them on one line, the tabs where the text starts.
 */
export default function PageTop<T extends string>({
  words,
  autoFocus,
  onPractise,
  ...tabs
}: {
  /** How many the exercise asks. */
  words: number;
  /** Back from the exercise, the button that led there has the focus again. */
  autoFocus: boolean;
  onPractise: () => void;
} & Pick<ComponentProps<typeof Tabs<T>>, "items" | "value" | "onChange" | "label">) {
  return (
    <div className="flex flex-col gap-y-5 md:flex-row-reverse md:items-end md:justify-between md:border-b md:border-rule">
      <button type="button" autoFocus={autoFocus} onClick={onPractise} className="btn-primary md:mb-3">
        S’exercer sur {words} mots
      </button>
      <Tabs {...tabs} className="md:border-b-0" />
    </div>
  );
}
