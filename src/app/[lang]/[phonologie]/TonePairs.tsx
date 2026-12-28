import Tally from "@/components/Tally";
import type { TonePair } from "@/data/zh/tone-pairs";
import { cn } from "@/lib/cn";
import ToneStaff from "./ToneStaff";
import { ACQUIRED, TONES, TONE_TEXT, isAcquired, pairName, pairTones, toneName, type PairProgress, type ToneProgress } from "./tones";

/** Every way two tones follow each other: a double-entry table that fills in as the pairs are learnt. */
export default function TonePairs({
  pairs,
  progress,
  last,
  onOpen,
}: {
  pairs: TonePair[];
  progress: ToneProgress;
  /** The view the learner comes back from, by its hash. */
  last: string | null;
  onOpen: (pairId: string) => void;
}) {
  const acquired = pairs.filter((pair) => isAcquired(progress[pair.id])).length;
  return (
    <div className="grid gap-x-12 gap-y-6 md:grid-cols-[17rem_1fr] md:grid-rows-[auto_1fr]">
      <div>
        <h2 className="text-xl md:text-2xl">Deux tons à la suite</h2>
        <p className="mt-2">
          En ligne la première syllabe, en colonne la deuxième. Ouvre une paire pour entendre ses mots.
        </p>
      </div>
      <table className="w-full table-fixed border-collapse md:col-start-2 md:row-span-2 md:row-start-1">
        <caption className="sr-only">Les paires de tons, première syllabe en ligne, deuxième syllabe en colonne</caption>
        <thead>
          <tr>
            <td className="w-8 md:w-14" />
            {TONES.map((tone) => (
              <th key={tone} scope="col" className="pb-2">
                <ToneHeading tone={tone} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TONES.filter((tone) => tone > 0).map((first) => (
            <tr key={first}>
              <th scope="row">
                <ToneHeading tone={first} />
              </th>
              {TONES.map((second) => {
                const pair = pairs.find((p) => p.tone1 === first && p.tone2 === second);
                return (
                  <td key={second} className="border border-rule p-0">
                    {pair && (
                      <PairCell pair={pair} progress={progress[pair.id]} focused={last?.startsWith(pair.id)} onOpen={onOpen} />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <p className="mb-2 font-semibold tabular-nums">
          {acquired} / {pairs.length} {acquired > 1 ? "acquises" : "acquise"}
        </p>
        <Tally value={acquired} max={pairs.length} />
        <p className="mt-3 text-sm text-soft">
          Une paire est acquise à partir de {ACQUIRED.answers} bonnes réponses et de {ACQUIRED.rate} % de réussite.
        </p>
      </div>
    </div>
  );
}

function ToneHeading({ tone }: { tone: number }) {
  return (
    <span className={cn("block text-left text-xs leading-tight font-semibold md:text-sm", TONE_TEXT[tone])}>
      <span className="sr-only">{toneName(tone)}</span>
      <span aria-hidden="true">{tone ? toneName(tone).replace(" ton", "") : "neutre"}</span>
    </span>
  );
}

function PairCell({
  pair,
  progress,
  focused,
  onOpen,
}: {
  pair: TonePair;
  progress?: PairProgress;
  focused?: boolean;
  onOpen: (pairId: string) => void;
}) {
  const done = isAcquired(progress);
  const state = done ? "acquise" : progress ? `${progress.correct} bonnes réponses sur ${progress.total}` : "pas encore travaillée";
  return (
    <button
      type="button"
      autoFocus={focused}
      onClick={() => onOpen(pair.id)}
      aria-label={`${pairName(pair)}, ${state}`}
      className={cn(
        "relative block w-full cursor-pointer p-1 pb-5 transition-colors md:p-4 md:pb-6",
        done ? "bg-spot text-white hover:bg-spot-ink" : "hover:bg-wash"
      )}
    >
      <ToneStaff tones={pairTones(pair)} across={3.5} weight={4.5} plain={done} />
      {progress && !done && (
        <span aria-hidden="true" className="absolute right-1.5 bottom-1.5 text-xs leading-none text-soft tabular-nums">
          {progress.correct} / {progress.total}
        </span>
      )}
    </button>
  );
}
