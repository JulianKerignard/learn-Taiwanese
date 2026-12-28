import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import Squares from "@/components/Squares";
import type { SandhiRule } from "@/data/zh/tone-pairs";
import ToneStaff from "./ToneStaff";

const MARKS = ["", "\u0304", "\u0301", "\u030c", "\u0300"];

/** The tone a pinyin syllable is marked with, 0 without a mark. */
const toneOf = (syllable: string) => Math.max(0, MARKS.findIndex((mark, tone) => tone > 0 && syllable.normalize("NFD").includes(mark)));

const tonesOf = (pinyin: string) => pinyin.split(" ").map(toneOf);

type Example = SandhiRule["examples"][number];

/** The words of a rule that change the same way share one drawing. */
function sameChange(examples: Example[]): Example[][] {
  const groups = new Map<string, Example[]>();
  for (const example of examples) {
    const key = [...tonesOf(example.original), ...tonesOf(example.actual)].join();
    groups.set(key, [...(groups.get(key) ?? []), example]);
  }
  return [...groups.values()];
}

/** The tones that change beside another: what is written, and what is said. */
export default function ToneSandhi({ rules }: { rules: SandhiRule[] }) {
  return (
    <>
      <p className="max-w-[58ch] text-lg">
        <Mixed>Certains tons changent devant le suivant : c’est le sandhi, 變調. Le pinyin garde le ton d’origine, la voix non.</Mixed>
      </p>
      {rules.map((rule) => (
        <section key={rule.title} className="mt-12 grid gap-x-12 gap-y-5 lg:grid-cols-[17rem_1fr]">
          <h2 className="text-xl">
            <Mixed>{rule.ruleFr}</Mixed>
          </h2>
          <div className="ruled">
            {sameChange(rule.examples).map((examples) => (
              <Change key={examples[0].original} examples={examples} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

function Change({ examples }: { examples: Example[] }) {
  const lang = useContentLang();
  const { original, actual } = examples[0];
  return (
    <div className="grid gap-x-8 gap-y-4 py-5 md:grid-cols-[22rem_1fr] md:items-center">
      <div className="grid grid-cols-2 gap-3">
        <figure>
          <figcaption className="mb-1 text-sm text-soft">Écrit</figcaption>
          <ToneStaff tones={tonesOf(original)} lines written plain weight={1.4} className="border border-rule text-soft" />
        </figure>
        <figure>
          <figcaption className="mb-1 text-sm font-semibold">Se dit</figcaption>
          <ToneStaff tones={tonesOf(actual)} lines weight={3} className="border border-rule" />
        </figure>
      </div>
      <ul className="space-y-3">
        {examples.map((example) => {
          const [changed, ...rest] = example.actual.split(" ");
          return (
            <li key={example.original} className="flex items-center gap-4">
              <Squares text={example.romanization} lang={lang} size="3.5rem" className="w-28 shrink-0" />
              <p className="min-w-0 flex-1 leading-snug">
                <span className="sr-only">S’écrit </span>
                <span className="text-soft">{example.original}</span>
                <span aria-hidden="true"> → </span>
                <span className="sr-only">, se dit </span>
                <strong>{changed}</strong> {rest.join(" ")}
                <span className="block text-sm">
                  <Mixed>{example.french}</Mixed>
                </span>
              </p>
              <AudioButton text={example.romanization} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
