import { Caption } from "@sixthshift/design-system/caption";
import { Card } from "@sixthshift/design-system/card";
import { Muted } from "@sixthshift/design-system/muted";
import { Link } from "@tanstack/react-router";
import { BookOpen, ChevronRight, Heart, ListChecks, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { PillarLayout } from "../../../../app/components/layout/PillarLayout";
import { LookThrough } from "../../../../app/features/itsTime/components/wayIn/LookThrough";
import { AskNow } from "../../../../app/features/settings/components/askNow/AskNow";
import { OfferExtra } from "../../../../app/features/settings/components/offerExtra/OfferExtra";
import { HeadedCard } from "../../../../components/HeadedCard";
import type { Tone } from "../../../../components/IconChip";
import { formatDate } from "../../../../lib/dates";
import { Calls } from "../../../journal/components/thisWeek/Calls";
import { KeepNow } from "../../../journal/components/thisWeek/KeepNow";
import { CheckIn } from "../../../journal/features/feelings/components/checkIn/CheckIn";
import { HardFortnight } from "../../../journal/features/feelings/components/fortnight/HardFortnight";
import { NextAppointment } from "../../../planner/features/appointments/components/NextAppointment";
import { ComingUp } from "../../../planner/features/tasks/components/comingUp/ComingUp";
import { ToDoNow } from "../../../planner/features/tasks/components/toDoNow/ToDoNow";
import { BestDoneThatWeek } from "../../components/doing/BestDoneThatWeek";
import { QuestionsWaitingNow } from "../../components/doing/QuestionsWaitingNow";
import { HeadsUp } from "../../components/headsUp/HeadsUp";
import { Part } from "../../components/Part";
import { AppointmentsThatWeek } from "../../components/week/AppointmentsThatWeek";
import { AskedThatWeek } from "../../components/week/AskedThatWeek";
import { KeptThatWeek } from "../../components/week/KeptThatWeek";
import { WorthKnowing } from "../../components/worthKnowing/WorthKnowing";
import { useHomePage } from "../../contexts/HomePageContext";
import { WeeklyCard } from "../../features/weekly/components/WeeklyCard";
import { DayTabs } from "./DayTabs";
import { WeekHeader } from "./WeekHeader";

/**
 * Home on a desktop: the dashboard over every pillar, as The week and Now
 * side by side, Now the larger share.
 *
 * - A call to make, when there is one, above everything (the Journal's
 *   `Calls`: a movement kept as different lately, or can't keep fluids down).
 * - Now, on the right: what's due, by where it comes from, a card each. To
 *   do, from the Planner (It's time's look through once near, the next
 *   appointment once close, to do now, what Expecting needs to know, what's
 *   coming), and To keep, for the Journal: what's asked rather than looked
 *   for (how you are today, the firsts around now, the places ready, the
 *   week's question). A peek has what was best done that week instead.
 * - The week, on the left: where you are (the week, its size, the whole
 *   pregnancy in a line), then To read, from the Library, a card too: the day by day as
 *   tabs, the heads-up, what's worth knowing (by title); and a peek's
 *   appointments and what was asked and kept.
 *
 * Now's groups sit side by side once it's wide enough (do · keep, with the
 * week beside: three columns), one under the other below that. The week is
 * first, in the page's order as on the screen, so its heading is the page's.
 * The page grows to 1760px (`width="full"`).
 */
export function HomeDesktop() {
  const { peeking, week, today } = useHomePage();
  return (
    <PillarLayout width="full">
      <div className="relative isolate flex flex-col gap-6">
        {/* The top bar's colour, on down behind the headings to a curve behind the baby, as on a phone. Wider than the screen, so it's shallow. */}
        <div aria-hidden className="absolute top-0 left-1/2 -z-10 h-112 w-[130vw] -translate-x-1/2 rounded-b-[50%_7rem] bg-(--expecting-header)" />
        <div className="pt-8 empty:hidden">
          <Calls />
        </div>
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-8">
          <div className="flex flex-col gap-6">
            <WeekHeader />
            <Group icon={BookOpen} tone="read" label="To read" from="from the Library" to="/library">
              <Part>
                <DayTabs key={week} />
              </Part>
              <Part>
                <HeadsUp />
              </Part>
              <Part>
                <WorthKnowing key={week} brief />
              </Part>
            </Group>
            <Part>
              <AppointmentsThatWeek />
            </Part>
            <Part>
              <AskedThatWeek />
            </Part>
            <Part>
              <KeptThatWeek />
            </Part>
          </div>

          <div className="@container flex flex-col gap-6 pt-10">
            {peeking ? (
              <Card className="empty:hidden">
                <BestDoneThatWeek />
              </Card>
            ) : (
              <>
                <p className="flex flex-col">
                  <Caption className="font-semibold tracking-widest uppercase">Now</Caption>
                  <span className="text-3xl font-display font-semibold text-fg-strong">
                    {formatDate(today, { weekday: "long", day: "numeric", month: "long" })}
                  </span>
                </p>
                <div className="grid items-start gap-6 [grid-template-areas:'do'_'keep'_'ahead'] @min-[56rem]:grid-cols-2 @min-[56rem]:[grid-template-areas:'do_keep'_'ahead_keep']">
                  <div className="[grid-area:do]">
                    <Group icon={ListChecks} label="To do" from="from the Planner" to="/planner">
                      <Part>
                        <LookThrough />
                      </Part>
                      <Part>
                        <NextAppointment />
                      </Part>
                      <div>
                        <ToDoNow />
                      </div>
                      <Part>
                        <AskNow />
                      </Part>
                      <Part>
                        <ComingUp />
                      </Part>
                    </Group>
                  </div>
                  <div className="[grid-area:keep]">
                    <Group icon={Heart} tone="keep" label="To keep" from="for the Journal" to="/journal">
                      <Part>
                        <CheckIn />
                      </Part>
                      <Part>
                        <HardFortnight />
                      </Part>
                      <KeepNow />
                      <Part>
                        <WeeklyCard />
                      </Part>
                    </Group>
                  </div>
                  <div className="flex flex-col gap-6 [grid-area:ahead] empty:hidden">
                    <QuestionsWaitingNow />
                    <Part>
                      <OfferExtra />
                    </Part>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </PillarLayout>
  );
}

/** One pillar's share of the board, a card of its own: its head in its colour (what it's for, where it comes from, and the way to the pillar); then its parts. */
function Group({
  icon,
  tone,
  label,
  from,
  to,
  children,
}: {
  icon: LucideIcon;
  tone?: Tone;
  label: string;
  from: string;
  to: "/planner" | "/journal" | "/library";
  children: ReactNode;
}) {
  return (
    <section aria-label={`${label}, ${from}`}>
      <HeadedCard
        icon={icon}
        tone={tone}
        title={
          <p className="flex items-center gap-2.5">
            <span className="font-display text-lg font-semibold text-fg-strong">{label}</span>
            <Muted>{from}</Muted>
          </p>
        }
        aside={
          <Link to={to} className="flex items-center gap-0.5 text-sm font-medium text-fg-brand hover:text-fg-brand-hovered">
            {to === "/planner" ? "Planner" : to === "/journal" ? "Journal" : "Library"}
            <ChevronRight aria-hidden size={16} />
          </Link>
        }
      >
        {children}
      </HeadedCard>
    </section>
  );
}
