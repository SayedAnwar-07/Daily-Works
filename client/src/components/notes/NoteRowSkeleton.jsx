import { Skeleton } from "@/components/ui/skeleton";

function NoteSkeletonItem({ showImage = false }) {
  return (
    <div
      aria-hidden="true"
      className="
        my-3 flex w-full flex-col gap-3
        rounded-xl border border-border
        bg-white px-3 py-4
        shadow-sm
        sm:px-5
      "
    >
      {/* CONTENT + OPTIONAL IMAGE */}
      <div className="flex min-w-0 items-start gap-4">
        {/* TEXT CONTENT */}
        <div className="min-w-0 flex-1 space-y-2.5">
          <Skeleton className="h-3.5 w-[90%] rounded-md" />

          <Skeleton className="h-3.5 w-[75%] rounded-md" />

          <Skeleton className="h-3.5 w-[55%] rounded-md" />
        </div>

        {/* IMAGE THUMBNAIL */}
        {showImage && (
          <Skeleton
            className="
              size-18 shrink-0 rounded-lg
              sm:size-20
            "
          />
        )}
      </div>

      {/* FOOTER */}
      <div className="flex items-center justify-between gap-3">
        {/* DATE */}
        <div className="flex items-center gap-1.5">
          <Skeleton className="size-3.5 rounded-sm" />

          <Skeleton className="h-3 w-24 rounded-md" />
        </div>

        {/* EDIT + DELETE BUTTONS */}
        <div className="flex shrink-0 items-center gap-2">
          <Skeleton
            className="
              size-9 rounded-lg
              border border-border
            "
          />

          <Skeleton
            className="
              size-9 rounded-lg
              border border-border
            "
          />
        </div>
      </div>
    </div>
  );
}

export default function NoteRowSkeleton({ count = 5 }) {
  return (
    <div role="status" aria-label="Loading notes" className="w-full">
      {Array.from({ length: count }, (_, index) => (
        <NoteSkeletonItem key={index} showImage={index % 3 === 0} />
      ))}

      <span className="sr-only">Loading your notes...</span>
    </div>
  );
}
