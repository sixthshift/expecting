import { PillarLayout } from "../../../app/components/layout/PillarLayout";
import { useLayout } from "../../../app/hooks/useLayout";
import { PlannerTabs } from "../components/PlannerTabs";
import { ToDoControls } from "../components/toDo/views/ToDoControls";
import { ToDoFoot } from "../components/toDo/views/ToDoFoot";
import { ToDoSummary } from "../components/toDo/views/ToDoSummary";
import { PlannerPageProvider } from "../contexts/PlannerPageContext";
import { PlannerRail } from "../desktop/components/PlannerRail";
import { TopicBoard } from "../desktop/components/toDo/TopicBoard";
import { TrackingBoard } from "../desktop/components/toDo/TrackingBoard";
import { WhenBoard } from "../desktop/components/toDo/WhenBoard";
import { useToDoViews } from "../hooks/useToDoView";
import { ByTopicView } from "../mobile/components/toDo/ByTopicView";
import { ByTrackingView } from "../mobile/components/toDo/ByTrackingView";
import { ByWhenView } from "../mobile/components/toDo/ByWhenView";

/**
 * To do, at `/planner/todo`: the tasks you track, one list looked at a way at
 * a time (`?view=`: when, the default; topic; tracking, the entries on it),
 * for everyone or one of you (`?whose=`), with what you could add where it
 * belongs (src/lib/planner/views.ts). A phone draws each view as a list, a
 * group under another; a desktop as a board, its groups side by side across
 * the page's width. Up next (`/planner`) is the same plan a week at a time,
 * with the appointments. While something has happened, the route draws the
 * quiet Planner, which puts To do aside.
 */
export function ToDoPage() {
  const desktop = useLayout() === "desktop";
  return (
    <PlannerPageProvider>
      <PillarLayout
        rail={<PlannerRail />}
        tabs={{ title: "Planner", nav: <PlannerTabs /> }}
        width={desktop ? "full" : undefined}
        title="To do"
        lead="What you're doing about the admin, looked at the way you need it."
      >
        <div className={desktop ? "flex flex-col gap-6" : "flex max-w-3xl flex-col gap-6"}>
          <div className={desktop ? "flex flex-wrap items-center justify-between gap-3" : "flex flex-col gap-3"}>
            <ToDoSummary />
            <ToDoControls />
          </div>
          {desktop ? <Boards /> : <Lists />}
        </div>
      </PillarLayout>
    </PlannerPageProvider>
  );
}

/** The open view as a list, on a phone, and what closes it. */
function Lists() {
  const shown = useToDoViews();
  if (shown.view === "tracking") {
    return (
      <>
        <ByTrackingView tracking={shown.tracking} />
        <ToDoFoot done={[]} />
      </>
    );
  }
  return shown.view === "topic" ? (
    <>
      <ByTopicView topic={shown.topic} />
      <ToDoFoot done={shown.topic.done} />
    </>
  ) : (
    <>
      <ByWhenView when={shown.when} />
      <ToDoFoot done={shown.when.done} />
    </>
  );
}

/** The open view as a board, on a desktop, and what closes it under the board. */
function Boards() {
  const shown = useToDoViews();
  if (shown.view === "tracking") {
    return (
      <>
        <TrackingBoard tracking={shown.tracking} />
        <Foot done={[]} />
      </>
    );
  }
  return shown.view === "topic" ? (
    <>
      <TopicBoard topic={shown.topic} />
      <Foot done={shown.topic.done} />
    </>
  ) : (
    <>
      <WhenBoard when={shown.when} />
      <Foot done={shown.when.done} />
    </>
  );
}

/** Under a board: the same foot, kept to a readable width. */
function Foot({ done }: { done: Parameters<typeof ToDoFoot>[0]["done"] }) {
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <ToDoFoot done={done} />
    </div>
  );
}
