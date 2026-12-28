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

/** Over the two drawings of a change, by what the pinyin of the course shows. */
const CAPTIONS: Record<SandhiRule["written"], [before: string, after: string]> = {
  original: ["S’écrit", "Se dit"],
  actual: ["À l’origine", "S’écrit et se dit"],
};

/** The tones that change beside another: what they were, and what is said. */
export default function ToneSandhi({ rules }: { rules: SandhiRule[] }) {
  return (
    <>
      <p className="max-w-[58ch] text-lg">
        <Mixed>
          Certains tons changent devant le suivant&nbsp;: c’est le sandhi, 變調. Le pinyin du cours écrit 不 et 一 comme ils se disent&nbsp;; le 3e ton, lui, garde son signe.
        </Mixed>
      </p>
      {rules.map((rule) => (
        <section key={rule.title} className="mt-12 grid gap-x-12 gap-y-5 lg:grid-cols-[17rem_1fr]">
          <div>
            <h2 className="text-xl">
              <Mixed>{rule.ruleFr}</Mixed>
            </h2>
            {rule.noteFr && (
              <p className="mt-2 max-w-[48ch]">
                <Mixed>{rule.noteFr}</Mixed>
              </p>
            )}
          </div>
          <div className="ruled">
            {sameChange(rule.examples).map((examples) => (
              <Change key={examples[0].native} examples={examples} captions={CAPTIONS[rule.written]} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

function Change({ examples, captions: [before, after] }: { examples: Example[]; captions: [before: string, after: string] }) {
  const lang = useContentLang();
  const { original, actual } = examples[0];
  return (
    <div className="grid gap-x-8 gap-y-4 py-5 md:grid-cols-[22rem_1fr] md:items-center">
      <div className="grid grid-cols-2 gap-3">
        <figure>
          <figcaption className="mb-1 text-sm text-soft">{before}</figcaption>
          <ToneStaff tones={tonesOf(original)} lines written plain weight={1.4} className="border border-rule text-soft" />
        </figure>
        <figure>
          <figcaption className="mb-1 text-sm font-semibold">{after}</figcaption>
          <ToneStaff tones={tonesOf(actual)} lines weight={3} className="border border-rule" />
        </figure>
      </div>
      <ul className="space-y-3">
        {examples.map((example) => {
          const [changed, ...rest] = example.actual.split(" ");
          return (
            <li key={example.native} className="flex items-center gap-4">
              <Squares text={example.native} lang={lang} size="3.5rem" className="w-28 shrink-0" />
              <p className="min-w-0 flex-1 leading-snug">
                <span className="sr-only">{before} </span>
                <span className="text-soft">{example.original}</span>
                <span aria-hidden="true"> → </span>
                <span className="sr-only">, {after.toLowerCase()} </span>
                <strong>{changed}</strong> {rest.join(" ")}
                <span className="block text-sm">
                  <Mixed>{example.french}</Mixed>
                </span>
              </p>
              <AudioButton text={example.native} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
