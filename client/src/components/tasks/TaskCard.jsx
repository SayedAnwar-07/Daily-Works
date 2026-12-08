import {
  CalendarDays,
  CalendarClock,
  Clock,
  Timer,
  Pencil,
  Trash2,
  Play,
  Pause,
  Check,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { formatDate, formatTime, formatDuration } from "@/lib/utils";
import { useState, useRef, useLayoutEffect } from "react";

const statusClass = {
  completed: "status-completed",
  running: "status-ongoing",
  scheduled: "status-pending",
  paused: "status-paused",
  delayed: "status-rescheduled",
};

const statusLabels = {
  completed: "Completed",
  running: "Ongoing",
  scheduled: "Pending",
  paused: "Paused",
  delayed: "Rescheduled",
};

export default function TaskCard({ task, onAction, onEdit, onReschedule }) {
  const scheduledTime = task.delayedUntil || task.scheduledAt;
  const isCompleted = task.status === "completed";
  const isRunning = task.status === "running";

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const descRef = useRef(null);

  useLayoutEffect(() => {
    const el = descRef.current;
    if (!el || expanded) return;

    const check = () => {
      setIsClamped(el.scrollHeight > el.clientHeight + 1);
    };

    check();

    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(check);
    observer.observe(el);

    return () => observer.disconnect();
  }, [task.description, expanded]);

  const primaryAction = () => onAction(task, isRunning ? "pause" : "start");

  const primaryLabel = isRunning
    ? "Pause"
    : task.startedAt
      ? "Resume"
      : "Start";

  const iconClass =
    "size-9 rounded-lg border bg-secondary " +
    "text-muted-foreground shadow-none transition-all duration-200 " +
    "hover:border-brand-dark hover:bg-brand-soft hover:text-foreground";

  return (
    <article
      className="
        group w-full rounded-xl
        border border-border bg-card
        text-card-foreground
        shadow-sm transition-all duration-200
        hover:border-border/80 hover:shadow-md
      "
    >
      <div className="p-4 sm:p-5 lg:px-6 lg:py-5">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="wrap-break-word text-[15px] font-semibold leading-6 tracking-tight text-foreground sm:text-base">
                {task.title}
              </h3>

              <span
                className={`
                  inline-flex shrink-0 items-center
                  gap-1.5 rounded-full
                  px-2.5 py-1 text-[11px] font-medium
                  ${statusClass[task.status] || statusClass.scheduled}
                `}
              >
                <span className="size-1.5 rounded-full bg-current" />
                {statusLabels[task.status] || task.status}
              </span>
            </div>
          </div>

          {/* TOP RIGHT ICON ACTIONS */}
          <div className="flex shrink-0 items-center gap-2">
            {/* DESKTOP RESCHEDULE ONLY */}
            {!isCompleted && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className={`${iconClass} hidden lg:inline-flex`}
                onClick={() => onReschedule(task)}
                title="Reschedule task"
                aria-label="Reschedule task"
              >
                <CalendarClock size={16} />
              </Button>
            )}

            {/* EDIT */}
            {!isCompleted && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className={`
                  ${iconClass}
                  hover:border-blue-500
                  hover:bg-blue-50
                  hover:text-blue-600
                `}
                onClick={() => onEdit(task)}
                title="Edit task"
                aria-label="Edit task"
              >
                <Pencil size={15} />
              </Button>
            )}

            {/* DELETE */}
            <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className={`
                    ${iconClass}
                    hover:bg-destructive/10
                    hover:text-destructive
                  `}
                  title="Delete task"
                  aria-label="Delete task"
                >
                  <Trash2 size={15} />
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent className="max-w-100 rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this task?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete{" "}
                    <span className="font-semibold text-foreground">
                      "{task.title}"
                    </span>
                    ? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel
                    className="
                      inline-flex h-9! w-full items-center justify-center
                      rounded-full border border-black bg-black px-6
                      text-sm font-semibold text-white shadow-none
                      transition-colors
                      hover:border-gray-800 hover:bg-gray-800! hover:text-white
                      focus-visible:outline-none focus-visible:ring-2
                      focus-visible:ring-black focus-visible:ring-offset-2
                      disabled:pointer-events-none disabled:opacity-50
                      sm:w-auto sm:min-w-30
                    "
                  >
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className="
                      inline-flex h-9! w-full items-center justify-center
                      rounded-full border border-red-600 bg-red-600 px-6
                      text-sm font-semibold text-white shadow-none
                      transition-colors
                      hover:border-red-700 hover:bg-red-700! hover:text-white
                      focus-visible:outline-none focus-visible:ring-2
                      focus-visible:ring-red-600 focus-visible:ring-offset-2
                      disabled:pointer-events-none disabled:opacity-50
                      sm:w-auto sm:min-w-30
                    "
                    onClick={() => onAction(task, "delete")}
                  >
                    Delete task
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* DESCRIPTION */}
        {task.description && (
          <div className="mt-2 max-w-4xl">
            <p
              ref={descRef}
              className={`
                whitespace-pre-wrap wrap-break-word
                text-[13px] leading-6 text-muted-foreground
                ${expanded ? "" : "line-clamp-2"}
              `}
            >
              {task.description}
            </p>

            {(isClamped || expanded) && (
              <button
                type="button"
                className="mt-1 text-xs font-medium text-brand-dark hover:underline"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "See less" : "See full"}
              </button>
            )}
          </div>
        )}

        {/* BOTTOM: METADATA + ACTIONS */}
        <div
          className="
            mt-5 flex flex-col gap-4
            border-t border-border/70 pt-4
            lg:flex-row lg:items-center
            lg:justify-between lg:gap-5
          "
        >
          {/* METADATA */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-muted-foreground">
            {scheduledTime ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  {formatDate(scheduledTime, {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} />
                  {formatTime(scheduledTime)}
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={14} />
                No fixed schedule
              </span>
            )}

            <span className="inline-flex items-center gap-1.5">
              <Timer size={14} />
              {formatDuration(task.totalDurationSeconds)}
            </span>

            {task.delayedUntil && (
              <span className="inline-flex items-center gap-1 text-amber-600">
                <CalendarClock size={14} />
                Rescheduled
              </span>
            )}
          </div>

          {/* BUTTONS */}
          {!isCompleted && (
            <div className="flex w-full shrink-0 items-center gap-2.5 lg:w-auto">
              <Button
                type="button"
                variant="outline"
                className="
                  h-9 min-w-0 flex-1
                  rounded-lg border-border bg-brand-secondary px-4
                  text-xs font-semibold shadow-none text-white
                  hover:bg-secondary
                  lg:flex-none
                "
                onClick={primaryAction}
              >
                {isRunning ? <Pause size={14} /> : <Play size={14} />}
                {primaryLabel}
              </Button>

              <Button
                type="button"
                className="
                  h-9 min-w-0 flex-1
                  rounded-lg bg-brand
                  px-4 text-xs font-semibold
                  text-ink shadow-none
                  hover:bg-brand-hover
                  lg:flex-none
                "
                onClick={() => onAction(task, "complete")}
              >
                <Check size={14} />
                Complete
              </Button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
