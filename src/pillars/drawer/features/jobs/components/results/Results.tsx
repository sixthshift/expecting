import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { jobsSaves } from "../../../../../../api/rpc/jobs";
import { useSave } from "../../../../../../app/hooks/useSave";
import { type Outcome, type Pick, type results, said } from "../../../../../../lib/drawer/jobs";

/** An answer mid-sentence: "you", their name, or "together". */
function inLine(pick: Pick, other: string): string {
  const word = said(pick, other);
  return pick === "you" ? word : word.toLowerCase();
}

/**
 * The jobs you've both answered, a card each: to talk about (what each of
 * you said) and settled (who, in a word). Changing one takes your answer
 * back and deals it again.
 */
export function Results({ results: { toTalk, settled }, other }: { results: ReturnType<typeof results>; other: string }) {
  const unpick = useSave(jobsSaves.unpickJob);
  const change = (o: Outcome) => (
    <Button variant="ghost" size="sm" className="shrink-0" aria-label={`Change: ${o.job.title}`} onClick={() => unpick({ jobId: o.job.id })}>
      Change
    </Button>
  );

  return (
    <div className="flex flex-col gap-4">
      {toTalk.length > 0 ? (
        <section aria-label="To talk about">
          <Card size="md" className="flex flex-col">
            <h2 className="mb-1 flex items-baseline gap-2 font-display text-lg font-semibold text-fg-strong">
              To talk about
              <span className="font-sans text-sm font-normal text-fg-subtle">{toTalk.length}</span>
            </h2>
            {toTalk.map((o) => (
              <div key={o.job.id} className="flex min-h-11 items-center gap-3 border-b border-border-subtle py-1 last:border-b-0">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-fg-strong">{o.job.title}</span>
                  <span className="text-xs text-fg-subtle">
                    You said {inLine(o.mine, other)}; {other} said {inLine(o.theirs, other)}
                  </span>
                </span>
                {change(o)}
              </div>
            ))}
          </Card>
        </section>
      ) : null}
      {settled.length > 0 ? (
        <section aria-label="Settled">
          <Card size="md" className="flex flex-col">
            <h2 className="mb-1 flex items-baseline gap-2 font-display text-lg font-semibold text-fg-strong">
              Settled
              <span className="font-sans text-sm font-normal text-fg-subtle">{settled.length}</span>
            </h2>
            {settled.map((o) => (
              <div key={o.job.id} className="flex min-h-11 items-center gap-3 border-b border-border-subtle py-1 last:border-b-0">
                <span className="flex-1 text-fg-strong">{o.job.title}</span>
                <span className="text-sm text-fg-normal">{said(o.who, other)}</span>
                {change(o)}
              </div>
            ))}
          </Card>
        </section>
      ) : null}
    </div>
  );
}
