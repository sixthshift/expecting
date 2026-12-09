import { Card } from "@sixthshift/design-system/card";
import { Skeleton } from "@sixthshift/design-system/skeleton";
import { cn } from "@sixthshift/design-system/utils";

/*
 * Shapes standing in for what's on their way, built of the library's
 * `Skeleton` (a step stronger than a card's fill, so it shows on one). For a
 * page whose layout is known, so it opens in its own shape instead of on a
 * blank; the stork (Loading) is for the app's first start, when there's no
 * page yet to stand in for.
 */

/**
 * Lines of text still to come: full width, the last one short, as a paragraph
 * ends. With a `label`, it is the region still loading, said once to a screen
 * reader ("Loading when to call"); without, it is part of a bigger one.
 */
export function SkeletonText({ lines = 3, label, className }: { lines?: number; label?: string; className?: string }) {
  const region = label ? { role: "status", "aria-busy": true, "aria-label": label } : { "aria-hidden": true };
  return (
    <div {...region} className={cn("flex flex-col gap-2", className)}>
      {Array.from({ length: lines }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed placeholders, never reordered
        <Skeleton key={i} className={cn("h-3.5", i === lines - 1 && lines > 1 ? "w-3/5" : "w-full")} />
      ))}
    </div>
  );
}

/**
 * A pillar's page still loading, in the frame: its heading, a line under it,
 * then cards, in the page's own width and gutters (as PillarLayout and the
 * pages lay them out). Said once to a screen reader.
 */
export function PageSkeleton() {
  return (
    <div role="status" aria-busy aria-label="Loading" className="mx-auto w-full max-w-6xl px-4 desktop:px-8">
      <div className="flex flex-col gap-3 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 desktop:pt-10 desktop:pb-8">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="grid gap-6 desktop:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] desktop:gap-10">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-5 w-32" />
          <Card className="flex flex-col gap-4">
            <Skeleton className="h-5 w-1/2" />
            <SkeletonText lines={4} />
          </Card>
          <Card className="flex flex-col gap-4">
            <Skeleton className="h-5 w-2/5" />
            <SkeletonText lines={2} />
          </Card>
        </div>
        <div className="hidden flex-col gap-3 desktop:flex">
          <Skeleton className="h-5 w-28" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-5 shrink-0" />
              <Skeleton className="h-4 flex-1" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
