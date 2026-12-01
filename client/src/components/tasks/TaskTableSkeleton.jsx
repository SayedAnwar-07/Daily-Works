import { Skeleton } from "@/components/ui/skeleton";

const SKELETON_COUNT = 8;

function TaskCardSkeleton() {
  return (
    <div className="rounded-md border border-border bg-card p-4 shadow-sm sm:p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-5 w-44 max-w-full rounded-md" />
          <Skeleton className="h-3.5 w-64 max-w-full rounded-md" />
        </div>

        <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
      </div>

      {/* Description */}
      <div className="mt-4 space-y-2">
        <Skeleton className="h-3 w-full max-w-lg rounded-md" />
        <Skeleton className="h-3 w-3/4 max-w-sm rounded-md" />
      </div>

      {/* Metadata */}
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="size-4 rounded" />
          <Skeleton className="h-3 w-24 rounded-md" />
        </div>

        <div className="flex items-center gap-2">
          <Skeleton className="size-4 rounded" />
          <Skeleton className="h-3 w-16 rounded-md" />
        </div>

        <div className="flex items-center gap-2">
          <Skeleton className="size-4 rounded" />
          <Skeleton className="h-3 w-14 rounded-md" />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <Skeleton className="h-3 w-24 rounded-md" />

        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-8 w-16 rounded-md" />
          <Skeleton className="h-8 w-20 rounded-md" />
          <Skeleton className="size-8 rounded-md" />
          <Skeleton className="size-8 rounded-md" />
          <Skeleton className="size-8 rounded-md" />
        </div>
      </div>
    </div>
  );
}

function DesktopTaskSkeleton() {
  return (
    <div className="rounded-md border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-4">
          <Skeleton className="size-10 shrink-0 rounded-md" />

          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48 rounded-md" />
            <Skeleton className="h-3 w-64 rounded-md" />
          </div>
        </div>

        <Skeleton className="h-6 w-20 rounded-full" />

        <Skeleton className="h-8 w-24 rounded-md" />

        <div className="flex gap-2">
          <Skeleton className="size-8 rounded-md" />
          <Skeleton className="size-8 rounded-md" />
          <Skeleton className="size-8 rounded-md" />
        </div>
      </div>
    </div>
  );
}

export default function TaskTableSkeleton() {
  return (
    <div
      className="w-full space-y-3"
      aria-label="Loading tasks"
      aria-busy="true"
    >
      {/* Mobile and tablet */}
      <div className="grid grid-cols-1 gap-3 lg:hidden">
        {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
          <TaskCardSkeleton key={index} />
        ))}
      </div>

      {/* Desktop */}
      <div className="hidden space-y-3 lg:block">
        {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
          <DesktopTaskSkeleton key={index} />
        ))}
      </div>

      {/* Loading pagination */}
      <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-5 sm:flex-row">
        <Skeleton className="h-4 w-40 rounded-md" />

        <div className="flex items-center gap-2">
          <Skeleton className="size-9 rounded-md" />
          <Skeleton className="size-9 rounded-md" />
          <Skeleton className="size-9 rounded-md" />
          <Skeleton className="size-9 rounded-md" />
        </div>
      </div>
    </div>
  );
}
