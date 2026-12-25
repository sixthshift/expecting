import { Body } from "@sixthshift/design-system/body";
import { Muted } from "@sixthshift/design-system/muted";
import { MobileBar } from "../../../../app/mobile/components/MobileBar";
import { sizeLabel, sizeLine } from "../../../../content/weeks";
import { toGo, weekRange } from "../../../../lib/labels";
import { gestationLabel, weekFromNow, weekLabel } from "../../../../lib/timeline";
import { WeekStepper } from "../../components/header/WeekStepper";
import { WholePregnancyLink } from "../../components/header/WholePregnancyLink";
import { SizeIcon } from "../../components/sizeIcon/SizeIcon";
import { Welcome } from "../../components/welcome/Welcome";
import { useHomePage } from "../../contexts/HomePageContext";
import { Baby } from "../../features/baby/components/Baby";
import { PregnancyStrip } from "../../features/timeline/components/strip/PregnancyStrip";

/**
 * The top of Home on a phone: the week in the bar that stays at the top
 * (`MobileBar`), "Week 30 · 30+3", read as "This week Week 30" (a peek shows
 * which: "Next week · Week 31"); under it, in a line, the baby's size and
 * how long to go (a peek, its dates), the baby, the whole pregnancy as a strip, and
 * the steps to the week before and after beside the way to the timeline.
 * Until there's a due date, "Home" and the welcome.
 */
export function WeekTop() {
  const { week, position, dueDate, note, peeking, today } = useHomePage();
  if (week === null || !position || !dueDate) {
    return (
      <div className="flex flex-col gap-6">
        <MobileBar>
          <h1 className="min-w-0 flex-1 truncate font-display text-xl font-semibold text-fg-strong">Home</h1>
        </MobileBar>
        {!dueDate ? <Welcome /> : null}
      </div>
    );
  }

  const size = note?.week === week ? note.size : null;
  const line = [size ? sizeLine(size) : null, peeking ? weekRange(week, dueDate) : toGo(today, dueDate)].filter(Boolean).join(" · ");
  return (
    <div className="flex flex-col gap-2">
      <MobileBar>
        <div className="min-w-0 flex-1 truncate">
          <h1 className="inline text-fg-strong">
            <span className={peeking ? "mr-1.5 text-sm text-fg-subtle" : "sr-only"}>{weekFromNow(week, position.week)}</span>{" "}
            <span className="font-display text-xl font-semibold">{weekLabel(week)}</span>
          </h1>
          {peeking ? null : <Muted> · {gestationLabel(position.gestationDays)}</Muted>}
        </div>
      </MobileBar>
      <div className="relative isolate flex flex-col gap-2">
        {/* The bar's colour, on down behind the baby to a curve, wider than the screen so it's shallow. */}
        <div aria-hidden className="absolute -inset-x-4 -top-6 bottom-12 -z-10 overflow-hidden">
          <div className="absolute inset-y-0 -inset-x-16 rounded-b-[50%_5.5rem] bg-(--expecting-header)" />
        </div>
        <div className="flex items-center gap-3">
          <Body className="min-w-0 flex-1 truncate" title={size ? sizeLabel(size) : undefined}>
            {line}
          </Body>
          <div className="size-8 shrink-0">{size?.like ? <SizeIcon like={size.like} className="size-full" /> : null}</div>
        </div>
        <Baby />
      </div>
      <PregnancyStrip now={position.week} at={week} />
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <WeekStepper />
        <WholePregnancyLink />
      </div>
    </div>
  );
}
