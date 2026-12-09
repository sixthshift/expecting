import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { Link } from "@tanstack/react-router";
import { usePapersQuery } from "../../../../../api/rpc/papers";
import { ordered } from "../../../../../lib/journal/papers";
import { PaperList } from "./PaperList";

/**
 * On Emergency info: the papers kept handy, opened in place, there with no
 * signal too (each phone keeps their pages). With none, how to put one there.
 */
export function PapersToHand() {
  const { data: papers } = usePapersQuery();
  const handy = ordered(papers.filter((p) => p.handy));
  return (
    <section aria-labelledby="emergency-papers" className="flex flex-col gap-3">
      <SectionTitle as="h2" id="emergency-papers">
        Papers to hand
      </SectionTitle>
      {handy.length > 0 ? (
        <Card className="p-1">
          <PaperList papers={handy} label="Papers kept handy" />
        </Card>
      ) : (
        <Muted as="p">
          The birth plan, or a result you'll be asked for:{" "}
          <Link to="/journal/collections/$name" params={{ name: "papers" }} className="underline">
            keep it handy in the Journal
          </Link>{" "}
          and it's here, with no signal too.
        </Muted>
      )}
    </section>
  );
}
